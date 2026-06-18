# Marketplace Order Flow

## Design Intent
- Support multi-seller checkouts (TikTok Shop / Shopee style) with a single payment plus seller-level fulfillment, cancellation, and payouts.
- Keep pricing, voucher, and allocation logic strictly tied to the SellerOrder aggregate so we can reason about SLA, cancellations, partial refunds, and multi-tenant accounting without recomputation.

## Core Aggregates
### Checkout (OrderGroup / ParentOrder)
- Models one customer checkout action and is the only object that touches payment state.
- Captures buyer, grand total, currency, payment reference, and allocation pointers for every linked SellerOrder.
- Holds the `PaymentIntent` lifecycle (`pending → succeeded`) and transitions `draft → placed → paid → completed`.
- Contains many SellerOrders; payments never attach to SellerOrders directly.

### SellerOrder
- Represents the contract between platform and a single seller and exists before payment in `draft` status.
- Aggregates product snapshot data (price, `final_price`, image, name), shipping details, voucher discounts, and address so downstream operations reference immutable snapshots.
- Drives seller dashboard, SLA tracking, fulfillment, cancellation, refund, and payout logic.
- Supports multi-level items so variant-level context (SKU, final price, attributes) is emitted before product data.

### Shipment / Fulfillment
- Strictly handles logistics for a SellerOrder.
- Lives under SellerOrder and never recomputes pricing, discounts, or payment information.
- Each SellerOrder can own multiple shipments if split fulfillment is required.

## Order Lifecycle
### Draft Phase (Before Payment)
- Draft SellerOrders are created when the customer lands on the Order Summary page and reflect the exact UI pricing at that moment (variants, vouchers, shipping, address, seller totals).
- Draft SellerOrders remain mutable and can expire via TTL cleanup; inventory is not deducted yet.
- Policies such as voucher validity and stock checks remain soft, with configuration choices driven by configuration tables.

### Place Order Phase (Critical Transaction)
> This is a business transaction, not just a status flip.
1. Lock all draft SellerOrders with `SELECT ... FOR UPDATE` to prevent concurrent edits.
2. Perform passive validation—no recalculations:
   - Ensure sellers are active and in good standing.
   - Confirm inventory is still sufficient based on existing snapshots.
   - Validate vouchers/carriers remain valid, but do not recompute totals.
3. Create the Checkout record, attach SellerOrders, and capture the `grand_total`, currency, and buyer reference.
4. Update each SellerOrder from `draft → placed`.
5. Instantiate the `PaymentIntent` for the Checkout (status `pending`).

*No price, shipping, or voucher recalculation occurs in this phase.*

### Payment Success
- `PaymentIntent` transitions `pending → succeeded`.
- Checkout moves `placed → paid`.
- Each SellerOrder moves `placed → confirmed` so sellers see payment-ready orders instantly.

### Fulfillment Phase
- Sellers own fulfillment per SellerOrder. They create Shipment records (logistics only) and transition SellerOrder through `shipping → delivered → completed` as goods move.
- Shipments inherit the persistence snapshot but never run pricing or payment logic.

## Cancellation, Refunds, & Allocation
- SellerOrder-level and SellerOrderItem-level cancellations are allowed to support partial order updates.
- Refunds act on the Checkout payment, not SellerOrders, using allocation metadata created during placement.
- Payment allocation ensures every SellerOrder gets a slice of the total for refund, payout, and accounting.
- Cancellation/refund rules:
  - Refund amount = prior allocations (snapshot) minus captured money; do not recompute totals.
  - Update seller-facing statuses so SellerDashboard shows `cancelling`, `cancelled`, or `partially_refunded` per SellerOrder/item as needed.

## Data Persistence Rules
- Persist immutable snapshots whenever the customer commits even draft data:
  - Product price (use variant `final_price`), name, image (`ImageUrl::from(..., 's3')`).
  - Shipping fee + carrier, voucher discount, shipping address, SellerOrder totals.
- Do not persist payment info during draft phase.
- Inventory deduction happens after Place Order succeeds.
- Avoid referencing Cart data once Place Order starts; SellerOrder is the new source of truth.

## State Machines
- **SellerOrder:** `draft → placed → confirmed → shipping → delivered → completed` (with cancellation/refund branches as needed).
- **Checkout:** `draft → placed → paid → completed`.

## Prohibited Designs
- Do not attach payments directly to SellerOrders.
- Do not recalculate shipping or pricing during Place Order or later phases.
- Do not treat Shipment as an Order aggregate or run payment logic there.
- Do not bypass SellerOrder; it's essential for fulfillment, SLA, payouts, refunds, and seller isolation.


## Operational Notes
- Place Order must be idempotent under retries—lock, validate, attach, update, and create payment in a single transaction.
- Use TTL/cleanup jobs to purge stale draft SellerOrders so sellers only see real demand.
- Allocate payments immediately for accounting, so refunds/payouts do not require recomputation.
- Voucher, shipping, and promotions are locked in the snapshot; they survive partial cancellations because totals come from SellerOrder snapshots.

## Payment Allocation, Refunds, & Payouts (Financial Ledger)

### New Core Tables

#### payment_allocations
- Purpose: immutable snapshot of how the Checkout payment is allocated to each SellerOrder for accounting, refunds, and payouts.
- Created during **Place Order**; never recomputed from SellerOrder totals later.
- Conceptual fields:
  - `id`
  - `checkout_id`
  - `seller_order_id`
  - `amount` (minor units)
  - `currency`
  - `allocation_type` (`item | shipping | voucher | platform_fee`)
  - `source_reference_id` (nullable; e.g., SellerOrderItem id)
  - timestamps
- Invariant: `Checkout.grand_total == SUM(payment_allocations.amount)`.

#### refunds
- Purpose: represent money returned from the **Checkout payment** (never from SellerOrder directly).
- Can be seller-scoped (by `seller_order_id`) or checkout-scoped.
- Conceptual fields:
  - `id`
  - `checkout_id`
  - `seller_order_id` (nullable)
  - `amount`, `currency`
  - `reason`
  - `status` (`pending | processing | succeeded | failed`)
  - timestamps
- Rule: Refund amount is derived from prior allocations (snapshot) and prior refunds; **do not recompute** SellerOrder totals.

#### payouts
- Purpose: track platform-to-seller settlements derived from allocations.
- Created after payment success; transitions independently from fulfillment.
- Conceptual fields:
  - `id`
  - `seller_id`
  - `seller_order_id`
  - `gross_amount`
  - `platform_fee`
  - `net_amount`
  - `currency`
  - `status` (`pending | payable | paid | failed`)
  - `available_at` (hold period end)
  - timestamps
- Rule: Payout amounts come from `payment_allocations` minus refunds and platform fees; **no recompute**.

### Updated Place Order Phase (Extended)
> Allocation is part of the critical transaction.
1. Lock all draft SellerOrders with `SELECT ... FOR UPDATE`.
2. Perform passive validation—no recalculations.
3. Create the Checkout record, attach SellerOrders, and capture the `grand_total`, currency, and buyer reference.
4. Update each SellerOrder from `draft → placed`.
5. Create `payment_allocations` for each SellerOrder (items/shipping/voucher/platform_fee).
6. Instantiate the `PaymentIntent` for the Checkout (status `pending`).

### Payment Success (Extended)
- `PaymentIntent` transitions `pending → succeeded`.
- Checkout moves `placed → paid`.
- Each SellerOrder moves `placed → confirmed`.
- Create `payouts` records (status `pending`) based on allocations (gross, fee, net).
- Perform inventory deduction after payment success (or per your chosen policy), without changing snapshots.

### Refund Flow
- Refunds act on the Checkout payment, using immutable allocation metadata.
- For partial cancellations:
  - Determine refundable amount from `payment_allocations` (minus previously refunded amounts).
  - Create a `refunds` record and execute via payment gateway.
  - Update seller-facing statuses (`cancelling`, `cancelled`, `partially_refunded`) without recomputing totals.

### Financial Invariants
- `Checkout.grand_total = SUM(payment_allocations.amount)`.
- `SUM(refunds.amount for checkout) ≤ SUM(payment_allocations.amount)`.
- Payout net amount = allocations − refunds − platform fees.


## Testing Checklist
1. Draft creation: ensure SellerOrders capture variant `final_price` and address with no payment record.
2. Place Order: locking + validation + Checkout/SellerOrder transitions + PaymentIntent creation without recalcs.
3. Payment success: Checkout/SellerOrder statuses change appropriately and seller dashboards reflect confirmed orders.
4. Partial cancellation: cancel SellerOrderItem, allocate refund via Checkout, update SellerOrder status.
5. Fulfillment: Shipment creation does not touch pricing/discount/payment data.
6. Allocation correctness: Checkout grand_total equals sum of payment_allocations; allocations align with SellerOrders/items.
7. Refund correctness: partial cancellations compute refund from allocations; no recomputation of totals; double-refund prevention.
8. Payout correctness: payouts derive from allocations minus fees/refunds; hold-period transitions and post-payout refunds handled (clawback/negative payout policy).

## Next Steps
1. Review remaining docs (e.g., `docs/product-card-resource.md`) to align language around variant-first presentation.
2. Confirm implementation (controllers/services) enforce these lifecycles in PHP and JS layers.
3. Add automated tests covering allocation, partial cancellation, and fulfillment hooks.
