/*
# Add delivery type, province and shipping cost to orders

1. Modified Table
- `orders` gets new columns:
  - `delivery_type` (text): 'local' (pickup or delivery inside Cajamarca) or 'provincia' (shipping to another province). Defaults to 'local'.
  - `shipping_province` (text, optional): name of the destination province when shipping to a province.
  - `shipping_cost` (numeric): shipping and packaging fee in soles. Defaults to 0.
  - `subtotal_soles` (numeric, optional): products total before shipping.

2. Constraints
- Shipping cost cannot be negative.
- A 'local' order has no province and no shipping cost.
- A 'provincia' order must name its province and have a shipping cost above zero.

3. Security
- No policy or grant changes. Visitors can still only insert orders, never read them.

4. Notes
- Only additive changes: no existing column is dropped or altered.
- Safe to re-run: columns and constraint are created only when missing.
*/

ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_type text NOT NULL DEFAULT 'local';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_province text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_cost numeric(10,2) NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal_soles numeric(10,2);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_delivery_type_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_delivery_type_check
      CHECK (delivery_type IN ('local', 'provincia'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_shipping_cost_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_shipping_cost_check
      CHECK (shipping_cost >= 0);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_delivery_consistency_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_delivery_consistency_check
      CHECK (
        (delivery_type = 'local' AND shipping_province IS NULL AND shipping_cost = 0)
        OR (delivery_type = 'provincia' AND shipping_province IS NOT NULL AND shipping_cost > 0)
      );
  END IF;
END $$;
