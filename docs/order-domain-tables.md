# Order Domain Tables Reference

## I. Core Order Domain (Mandatory)

### 1️⃣ Cart / Giỏ hàng
- **Table:** `carts`
- **Meaning (EN):** Mutable shopping cart where the customer assembles items; not an order and not used for accounting.
- **Ý nghĩa (VI):** Giỏ hàng động do khách hàng thao tác; không phải order và không dùng cho kế toán.
- **Relationships / Quan hệ:**
  - Cart `hasMany` `CartItem` / Cart 1 — N `CartItem`.
  - Cart `belongsTo` `User` / Cart thuộc về `User`.

### 2️⃣ CartItem / Mục giỏ hàng
- **Table:** `cart_items`
- **Meaning (EN):** Individual item in the cart, used solely to build draft SellerOrders; stores only intent (variant, quantity, selection) and never monetary fields.
- **Ý nghĩa (VI):** Một món trong giỏ hàng, chỉ dùng để dựng SellerOrder nháp; chỉ lưu ý định (variant, quantity, is_selected), không lưu giá/giảm giá/tổng tiền.
- **Relationships / Quan hệ:**
  - `belongsTo` `Cart`.
  - `belongsTo` `Product`.
  - `belongsTo` `ProductVariant`.

### 3️⃣ SellerOrder ⭐ / Đơn hàng Seller (tập trung)
- **Table:** `seller_orders`
- **Meaning (EN):** Business order per seller that the seller sees, processes, cancels, refunds, and draws payouts from.
- **Ý nghĩa (VI):** Đơn hàng nghiệp vụ theo từng seller; seller xem, xử lý, huỷ, refund, và nhận payout từ này.
- **Relationships / Quan hệ:**
  - `belongsTo` `User` (buyer) / Thuộc về người mua.
  - `belongsTo` `Seller` / Thuộc về seller.
  - `belongsTo` `Checkout` (nullable when draft) / Thuộc về Checkout (có thể null ở nháp).
  - `hasMany` `SellerOrderItem`.
  - `hasMany` `Shipment`.

### 4️⃣ SellerOrderItem / Mục đơn hàng seller
- **Table:** `seller_order_items`
- **Meaning (EN):** Snapshot of the item tied to a SellerOrder; smallest unit for cancellation or refund.
- **Ý nghĩa (VI):** Mục hàng đã snapshot trong SellerOrder; đơn vị nhỏ nhất để huỷ hoặc refund.
- **Relationships / Quan hệ:**
  - `belongsTo` `SellerOrder`.
  - `belongsTo` `Product` (reference) / Tham chiếu tới `Product`.
  - `belongsTo` `ProductVariant` (reference) / Tham chiếu tới `ProductVariant`.

### 5️⃣ Checkout (OrderGroup / ParentOrder) / Giao dịch tổng
- **Table:** `checkouts`
- **Meaning (EN):** Represents one place order action; the legal order with the customer that holds payment.
- **Ý nghĩa (VI):** Đại diện cho một lần place order; đơn pháp lý với khách hàng kèm thông tin thanh toán.
- **Relationships / Quan hệ:**
  - `belongsTo` `User`.
  - `hasMany` `SellerOrder`.
  - `hasMany` `Payment`.

## II. Payment Domain (Mandatory)

### 6️⃣ Payment / Giao dịch thanh toán
- **Table:** `payments`
- **Meaning (EN):** Payment transaction (Stripe, VNPAY, Momo, COD, etc.) always tied to a Checkout.
- **Ý nghĩa (VI):** Giao dịch thanh toán (Stripe, VNPAY, Momo, COD...) luôn gắn với một Checkout.
- **Relationships / Quan hệ:**
  - `belongsTo` `Checkout`.
  - `hasMany` `PaymentAllocation`.
  - `hasMany` `Refund`.

### 7️⃣ PaymentAllocation / Phân bổ thanh toán
- **Table:** `payment_allocations`
- **Meaning (EN):** Allocates payment amounts to each SellerOrder; foundation for refunds, payouts, and accounting.
- **Ý nghĩa (VI):** Phân bổ tiền từ payment tới mỗi SellerOrder; nền tảng cho refund, payout, kế toán.
- **Relationships / Quan hệ:**
  - `belongsTo` `Payment`.
  - `belongsTo` `SellerOrder`.

### 8️⃣ Refund / Hoàn tiền
- **Table:** `refunds`
- **Meaning (EN):** Records a refund action (full or partial) against a payment.
- **Ý nghĩa (VI):** Ghi nhận hoàn tiền (toàn phần hoặc một phần) dựa trên payment.
- **Relationships / Quan hệ:**
  - `belongsTo` `Payment`.
  - `hasMany` `RefundItem`.

### 9️⃣ RefundItem / Mục hoàn tiền
- **Table:** `refund_items`
- **Meaning (EN):** Maps refund details back to SellerOrders or SellerOrderItems.
- **Ý nghĩa (VI):** Liên kết hoàn tiền tới SellerOrder hoặc SellerOrderItem cụ thể.
- **Relationships / Quan hệ:**
  - `belongsTo` `Refund`.
  - `belongsTo` `SellerOrder`.
  - `(optional) belongsTo` `SellerOrderItem`.

## III. Logistics Domain (Recommended)

### 🔟 Shipment / Đơn giao vận
- **Table:** `shipments`
- **Meaning (EN):** Logistics entity representing delivery; handles only logistics logic.
- **Ý nghĩa (VI):** Thực thể giao vận; chỉ xử lý logistics và không đứng trong logic thanh toán.
- **Relationships / Quan hệ:**
  - `belongsTo` `SellerOrder`.
  - `belongsTo` `Carrier` (optional).

## IV. Promotion / Pricing Support (Common)

### 1️⃣1️⃣ Voucher / Mã giảm giá
- **Table:** `vouchers`
- **Meaning (EN):** Platform- or seller-level vouchers.
- **Ý nghĩa (VI):** Voucher cấp bởi nền tảng hoặc seller.
- **Relationships / Quan hệ:**
  - `belongsTo` `Seller` (nullable for platform vouchers).
  - Applied via snapshot data stored on `SellerOrder`.

### 1️⃣2️⃣ Seller / Seller
- **Table:** `sellers`
- **Meaning (EN):** Shop or merchant who fulfills SellerOrders.
- **Ý nghĩa (VI):** Chủ shop/merchant xử lý SellerOrder.
- **Relationships / Quan hệ:**
  - `hasMany` `SellerOrder`.
  - `hasMany` `Product`.

## V. Accounting / Settlement (Needed Sooner or Later)

### 1️⃣3️⃣ SellerPayout / Trả tiền cho seller
- **Table:** `seller_payouts`
- **Meaning (EN):** Settlement record for paying sellers based on allocations.
- **Ý nghĩa (VI):** Đối soát và trả tiền cho seller dựa trên allocation.
- **Relationships / Quan hệ:**
  - `belongsTo` `Seller`.
  - `hasMany` `SellerOrder`.
  - Based on `PaymentAllocation` data.

## VI. Refactor Guidance / Hướng dẫn chuẩn hóa
- **Checkout (currently `Order`?):** If the existing `Order` model/table represents the parent order/payment boundary, rename `Order.php` → `Checkout.php` and `orders` → `checkouts`; relationships: `belongsTo User`, `hasMany SellerOrder`, `hasMany Payment`.
- **SellerOrder (currently `OrderItem`/`OrderStatusHistory`?):** If the existing `Order` is actually per-seller, invert the mapping so per-seller records become `SellerOrder` (`seller_orders`) and the parent becomes `Checkout`.
- **SellerOrderItem:** Rename `OrderItem` → `SellerOrderItem` and `order_items` → `seller_order_items`; belongs to `SellerOrder`, references `Product`/`ProductVariant`.
- **Status history:** Rename `OrderStatusHistory` → `SellerOrderStatusHistory` (or consolidate into `seller_order_events`) scoped to `SellerOrder`.
- **Payment:** Rename `PaymentTransaction` → `Payment`; ensure it belongs to `Checkout` only, then allocate via `payment_allocations`.
- **Shipment:** Keep `Shipment` under `SellerOrder`; avoid separate `ShippingOrder` entities owning pricing/payments.
