# Order workflow

Burgello has no backend and takes no online payment. The site **prepares** a Cash on
Delivery order message; the customer sends it on WhatsApp; the shop confirms. The site
never says an order is placed or confirmed.

## Customer journey

1. Add signature burgers (carousel, menu, quick view) or a custom burger (builder) to
   the bag. The bag persists in `localStorage` across reloads (ids, configs and
   quantities only; prices are recalculated from current data on load).
2. Open the bag → **Checkout**.
3. Fill in name, phone (Bangladeshi mobile format, `01XXXXXXXXX` or `+8801XXXXXXXXX`),
   address, delivery area and optional notes. Payment method is Cash on Delivery.
   The form validates with zod; errors are announced to screen readers.
4. **Prepare WhatsApp order.** The site shows:
   > Your order details are ready. Please send your WhatsApp message to request order confirmation.
   plus the full message, and:
   - **Open WhatsApp** (only if `whatsappNumber` is configured) → `https://wa.me/<number>?text=<encoded message>`
   - **Copy message** (always available; falls back to a hidden textarea copy if the
     Clipboard API is blocked)
5. After opening WhatsApp the customer can clear the bag with the explicit "I have sent my message, clear my bag" button. The
   bag is not cleared automatically, because sending the message is not proof of an order.

Checkout details (name, phone, address) are **not** stored in `localStorage`.

## Message format

```
Hello Burgello!

I would like to place the following order:

Customer Name: …
Phone: …
Delivery Address: …
Delivery Area: …

ORDER DETAILS

1. Burgello Classic
Quantity: 2
Price: BDT … each, BDT … total

2. Custom Burger
Bun: Classic Sesame Bun
Patty: Grilled Beef Patty x2
Cheese: Cheddar Cheese
Sauces: Signature Burgello Sauce
Quantity: 1
Price: BDT … each, BDT … total

Subtotal: BDT …
Delivery Charge: BDT …          (or "To Be Confirmed")
Estimated Total: BDT …           (" + delivery" when the fee is unknown)
Payment Method: Cash on Delivery
Additional Notes: …              (or "None")

Please confirm my order. Thank you!
```

Built by `buildOrderMessage` in `src/services/orderService.ts`; covered by
`tests/unit/orderService.test.ts`.

## Going live checklist

- [ ] Set `whatsappNumber` in `src/config/store.ts` and test on a phone.
- [ ] Replace demo prices and delivery zones/fees; set `pricesAreDemo: false`.
- [ ] Decide who answers WhatsApp orders and how fast; state real hours in the footer.
- [ ] Optional later: a backend `OrderChannel` (order IDs, kitchen dashboard, SMS). Not in scope.
