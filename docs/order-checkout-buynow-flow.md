# 🛒 Order / Checkout / Buy Now – Database Design & Flow
## (Thiết kế cơ sở dữ liệu & luồng nghiệp vụ)

## 1. Architecture Overview / Tổng quan kiến trúc

The multi-seller marketplace system is designed with four clearly separated data layers.

Hệ thống marketplace nhiều seller được thiết kế theo 4 lớp dữ liệu tách biệt.

Cart (storage, mutable)
→ Draft Checkout (snapshot, immutable)
→ Checkout (payment boundary)
→ Seller Order (fulfillment)

Each layer has a single responsibility and must not overlap.
Mỗi lớp chỉ đảm nhiệm một vai trò duy nhất, không chồng chéo trách nhiệm.

---

## 2. Database Table Design / Thiết kế bảng dữ liệu

### 2.1 Cart Layer

### Table: carts
Vietnamese:
Giỏ hàng tạm thời gắn với user hoặc token.
Không lưu subtotal/discount/total; backend tính từ item.

English:
Transient cart tied to user or token.
No stored subtotal/discount/total; backend derives from items.

Fields:
- id
- user_id
- token
- status
- currency
- created_at
- updated_at

---

### Table: cart_items
Vietnamese:
Lưu trữ ý định mua dài hạn của người dùng, dùng để đồng bộ giữa nhiều thiết bị.
Không dùng trực tiếp cho checkout.

English:
Stores long-term purchase intent and syncs cart across devices.
Never used directly for checkout.

Fields:
- id
- cart_id
- product_id
- variant_id
- quantity
- is_selected
- created_at
- updated_at

---

### 2.2 Draft Checkout Layer

### Table: draft_checkouts
Vietnamese:
Snapshot bất biến cho một phiên checkout, có TTL, không có payment.

English:
Immutable snapshot for a checkout session, TTL-based, no payment info.

Fields:
- id
- draft_type (cart | instant)
- user_id
- token
- status (active | checked_out | expired)
- expires_at
- created_at

---

### Table: draft_checkout_items
Vietnamese:
Danh sách sản phẩm đã được chốt giá cho checkout.

English:
Items with frozen price for checkout.

Fields:
- id
- draft_checkout_id
- product_id
- variant_id
- seller_id
- qty
- unit_price
- discount_amount
- line_total
- product_snapshot
- created_at

---

### Table: draft_checkout_tokens
Vietnamese:
Token truy cập checkout, public, one-time, bảo mật.

English:
Public, one-time checkout access tokens.

Fields:
- id
- draft_checkout_id
- token
- expires_at
- used_at
- created_at

---

### 2.3 Checkout Layer

### Table: checkouts
Vietnamese:
Đại diện cho một lần thanh toán duy nhất.

English:
Represents a single payment transaction.

Fields:
- id
- code
- user_id
- currency
- subtotal
- shipping_total
- discount_total
- grand_total
- payment_method
- transaction_id
- status (pending | paid | cancelled)
- created_at

---

### 2.4 Seller Fulfillment Layer

### Table: seller_orders
Vietnamese:
Đơn hàng theo từng seller để giao vận.

English:
Seller-specific orders for fulfillment.

Fields:
- id
- checkout_id
- seller_id
- code
- subtotal
- shipping_total
- grand_total
- status
- created_at

---

### Table: seller_order_items
Vietnamese:
Chi tiết sản phẩm theo seller order.

English:
Items belonging to a seller order.

Fields:
- id
- seller_order_id
- product_id
- variant_id
- qty
- unit_price
- line_total
- created_at

---

## 3. Business Flows / Luồng nghiệp vụ

### Flow 1: Add to Cart → Cart → Checkout → Pay
- Write cart_items
- Create draft_checkouts, draft_checkout_items, draft_checkout_tokens
- Create checkouts
- Create seller_orders and seller_order_items

### Flow 2: Add to Cart → Checkout → Pay
- Write cart_items
- Create draft from all cart items
- Pay and create checkout and seller orders

### Flow 3: Buy Now → Pay
- Create instant draft (no cart usage)
- Checkout via token
- Create checkout and seller orders

---

## 4. Invariants / Nguyên tắc bất biến

- Checkout never reads cart directly
- Buy Now never mutates cart
- Price is frozen only at draft stage
- Draft is immutable
- Token is one-time use
- Checkout is read-only

---

## 5. Summary / Tổng kết

Cart để gom hàng  
Draft Checkout để chốt giá  
Checkout để trả tiền  
Seller Order để giao hàng
