-- ============================================================
-- Dolce POS v2 — Complete Database Schema
-- Run each block in order in the Supabase SQL Editor
-- ============================================================

-- ── Block 1: Enums ──────────────────────────────────────────

CREATE TYPE order_type AS ENUM ('walk_in', 'preorder');
CREATE TYPE fulfillment_type AS ENUM ('pickup', 'delivery');
CREATE TYPE order_status AS ENUM ('yet', 'preparing', 'ready', 'prepared');
CREATE TYPE fulfillment_status AS ENUM ('yet_to_pickup', 'picked_up', 'delivered');
CREATE TYPE product_category AS ENUM ('Cakes', 'Pastries', 'Brownies', 'Beverages', 'Others');

-- ── Block 2: Products ───────────────────────────────────────

CREATE TABLE products (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name     TEXT NOT NULL,
  category         product_category NOT NULL,
  price            NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock_quantity   INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX idx_products_category ON products (category);

-- ── Block 3: Orders + Order ID Function ─────────────────────

CREATE OR REPLACE FUNCTION generate_order_id()
RETURNS TEXT AS $$
DECLARE
  today_prefix TEXT;
  last_sequence INTEGER;
  new_sequence  INTEGER;
  new_order_id  TEXT;
BEGIN
  today_prefix := TO_CHAR(now(), 'YYMMDD');

  SELECT COALESCE(
    MAX(CAST(SPLIT_PART(order_id, '-', 2) AS INTEGER)), 0
  )
  INTO last_sequence
  FROM orders
  WHERE order_id LIKE today_prefix || '-%';

  new_sequence := last_sequence + 1;
  new_order_id := today_prefix || '-' || LPAD(new_sequence::TEXT, 3, '0');
  RETURN new_order_id;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE orders (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id           TEXT NOT NULL UNIQUE DEFAULT generate_order_id(),
  order_type         order_type NOT NULL,
  fulfillment_type   fulfillment_type NOT NULL,
  order_status       order_status NOT NULL DEFAULT 'yet',
  fulfillment_status fulfillment_status NULL,
  customer_name      TEXT NOT NULL,
  customer_phone     TEXT NULL,
  notes              TEXT NULL,
  total_amount       NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  scheduled_at       TIMESTAMPTZ NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX idx_orders_order_status ON orders (order_status);
CREATE INDEX idx_orders_order_type   ON orders (order_type);
CREATE INDEX idx_orders_created_at   ON orders (created_at DESC);
CREATE INDEX idx_orders_scheduled_at ON orders (scheduled_at) WHERE scheduled_at IS NOT NULL;

-- ── Block 4: Order Items ────────────────────────────────────

CREATE TABLE order_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name  TEXT NOT NULL,
  quantity      INTEGER NOT NULL CHECK (quantity > 0),
  unit_price    NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  subtotal      NUMERIC(10, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_order_items_order_id ON order_items (order_id);

-- ── Block 5: Auto-calculate Order Total ─────────────────────

CREATE OR REPLACE FUNCTION sync_order_total()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE orders
  SET total_amount = (
    SELECT COALESCE(SUM(subtotal), 0)
    FROM order_items
    WHERE order_id = COALESCE(NEW.order_id, OLD.order_id)
  )
  WHERE id = COALESCE(NEW.order_id, OLD.order_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER order_items_sync_total
  AFTER INSERT OR UPDATE OR DELETE ON order_items
  FOR EACH ROW EXECUTE FUNCTION sync_order_total();

-- ── Block 6: Row Level Security ─────────────────────────────

ALTER TABLE products    ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "products_select" ON products FOR SELECT USING (true);
CREATE POLICY "products_insert" ON products FOR INSERT WITH CHECK (true);
CREATE POLICY "products_update" ON products FOR UPDATE USING (true);
CREATE POLICY "products_delete" ON products FOR DELETE USING (true);

CREATE POLICY "orders_select" ON orders FOR SELECT USING (true);
CREATE POLICY "orders_insert" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "orders_update" ON orders FOR UPDATE USING (true);
CREATE POLICY "orders_delete" ON orders FOR DELETE USING (true);

CREATE POLICY "order_items_select" ON order_items FOR SELECT USING (true);
CREATE POLICY "order_items_insert" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "order_items_update" ON order_items FOR UPDATE USING (true);
CREATE POLICY "order_items_delete" ON order_items FOR DELETE USING (true);

-- ── Block 7: Realtime ───────────────────────────────────────

ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE order_items;
ALTER PUBLICATION supabase_realtime ADD TABLE products;

-- ── Block 8: Seed Products ──────────────────────────────────

INSERT INTO products (product_name, category, price, stock_quantity) VALUES
  ('Chocolate Truffle Cake',   'Cakes',      850,  10),
  ('Vanilla Bean Cake',        'Cakes',      750,  8),
  ('Strawberry Shortcake',     'Cakes',      900,  6),
  ('Butter Croissant',         'Pastries',   120,  25),
  ('Almond Danish',            'Pastries',   150,  20),
  ('Pain au Chocolat',         'Pastries',   140,  18),
  ('Classic Brownie',          'Brownies',   80,   30),
  ('Walnut Brownie',           'Brownies',   100,  25),
  ('Cream Cheese Brownie',     'Brownies',   110,  20),
  ('Cold Coffee',              'Beverages',  180,  50),
  ('Hot Chocolate',            'Beverages',  160,  50),
  ('Mango Smoothie',           'Beverages',  200,  40),
  ('Gift Box (Small)',         'Others',     200,  15),
  ('Gift Box (Large)',         'Others',     350,  10);
