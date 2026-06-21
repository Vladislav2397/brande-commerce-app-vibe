-- Категории и вариации товаров

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS has_variants BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);

CREATE TABLE IF NOT EXISTS product_options (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_product_options_product_id ON product_options(product_id);

CREATE TABLE IF NOT EXISTS product_option_values (
  id SERIAL PRIMARY KEY,
  option_id INTEGER NOT NULL REFERENCES product_options(id) ON DELETE CASCADE,
  value VARCHAR(100) NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_product_option_values_option_id ON product_option_values(option_id);

CREATE TABLE IF NOT EXISTS product_variants (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku VARCHAR(100),
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url TEXT NOT NULL DEFAULT '',
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON product_variants(product_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_product_variants_sku ON product_variants(sku) WHERE sku IS NOT NULL;

CREATE TABLE IF NOT EXISTS product_variant_option_values (
  variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  option_value_id INTEGER NOT NULL REFERENCES product_option_values(id) ON DELETE CASCADE,
  PRIMARY KEY (variant_id, option_value_id)
);

ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS variant_id INTEGER REFERENCES product_variants(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS variant_label TEXT NOT NULL DEFAULT '';

INSERT INTO categories (name, slug) VALUES
  ('Одежда', 'clothing'),
  ('Электроника', 'electronics'),
  ('Аксессуары', 'accessories'),
  ('Для дома', 'home')
ON CONFLICT (slug) DO NOTHING;

UPDATE products SET category_id = (SELECT id FROM categories WHERE slug = 'electronics')
WHERE name IN ('Беспроводные наушники', 'Умные часы', 'Смартфон 128 ГБ', 'Портативная колонка', 'Механическая клавиатура', 'Беспроводная мышь');

UPDATE products SET category_id = (SELECT id FROM categories WHERE slug = 'accessories')
WHERE name IN ('Рюкзак городской');

UPDATE products SET category_id = (SELECT id FROM categories WHERE slug = 'home')
WHERE name IN ('Кофемашина');

-- Демо: вариации для умных часов (цвет ремешка)
DO $$
DECLARE
  v_product_id INTEGER;
  v_option_id INTEGER;
  v_black_id INTEGER;
  v_silver_id INTEGER;
  v_variant_id INTEGER;
BEGIN
  SELECT id INTO v_product_id FROM products WHERE name = 'Умные часы' LIMIT 1;
  IF v_product_id IS NULL THEN
    RETURN;
  END IF;

  INSERT INTO product_options (product_id, name, sort_order)
  VALUES (v_product_id, 'Цвет ремешка', 0)
  RETURNING id INTO v_option_id;

  INSERT INTO product_option_values (option_id, value, sort_order)
  VALUES (v_option_id, 'Чёрный', 0)
  RETURNING id INTO v_black_id;

  INSERT INTO product_option_values (option_id, value, sort_order)
  VALUES (v_option_id, 'Серебристый', 1)
  RETURNING id INTO v_silver_id;

  INSERT INTO product_variants (product_id, sku, price, stock, is_default)
  VALUES (v_product_id, 'watch-black', 8999.00, 8, true)
  RETURNING id INTO v_variant_id;
  INSERT INTO product_variant_option_values (variant_id, option_value_id)
  VALUES (v_variant_id, v_black_id);

  INSERT INTO product_variants (product_id, sku, price, stock, is_default)
  VALUES (v_product_id, 'watch-silver', 9299.00, 7, false)
  RETURNING id INTO v_variant_id;
  INSERT INTO product_variant_option_values (variant_id, option_value_id)
  VALUES (v_variant_id, v_silver_id);

  UPDATE products
  SET has_variants = true, price = 8999.00, stock = 15
  WHERE id = v_product_id;
END $$;

-- Демо: смартфон с вариантами памяти
DO $$
DECLARE
  v_product_id INTEGER;
  v_option_id INTEGER;
  v_128_id INTEGER;
  v_256_id INTEGER;
  v_variant_id INTEGER;
BEGIN
  SELECT id INTO v_product_id FROM products WHERE name = 'Смартфон 128 ГБ' LIMIT 1;
  IF v_product_id IS NULL THEN
    RETURN;
  END IF;

  UPDATE products SET name = 'Смартфон Pro' WHERE id = v_product_id;

  INSERT INTO product_options (product_id, name, sort_order)
  VALUES (v_product_id, 'Память', 0)
  RETURNING id INTO v_option_id;

  INSERT INTO product_option_values (option_id, value, sort_order)
  VALUES (v_option_id, '128 ГБ', 0)
  RETURNING id INTO v_128_id;

  INSERT INTO product_option_values (option_id, value, sort_order)
  VALUES (v_option_id, '256 ГБ', 1)
  RETURNING id INTO v_256_id;

  INSERT INTO product_variants (product_id, sku, price, stock, is_default)
  VALUES (v_product_id, 'phone-128', 42999.00, 6, true)
  RETURNING id INTO v_variant_id;
  INSERT INTO product_variant_option_values (variant_id, option_value_id)
  VALUES (v_variant_id, v_128_id);

  INSERT INTO product_variants (product_id, sku, price, stock, is_default)
  VALUES (v_product_id, 'phone-256', 47999.00, 4, false)
  RETURNING id INTO v_variant_id;
  INSERT INTO product_variant_option_values (variant_id, option_value_id)
  VALUES (v_variant_id, v_256_id);

  UPDATE products
  SET has_variants = true, price = 42999.00, stock = 10, category_id = (SELECT id FROM categories WHERE slug = 'electronics')
  WHERE id = v_product_id;
END $$;

-- Демо: футболка с размерами
INSERT INTO products (name, description, price, image_url, stock, category_id, has_variants)
SELECT
  'Футболка базовая',
  'Хлопковая футболка унисекс с классическим кроем.',
  1999.00,
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
  0,
  (SELECT id FROM categories WHERE slug = 'clothing'),
  false
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Футболка базовая');

DO $$
DECLARE
  v_product_id INTEGER;
  v_option_id INTEGER;
  v_s_id INTEGER;
  v_m_id INTEGER;
  v_l_id INTEGER;
  v_variant_id INTEGER;
BEGIN
  SELECT id INTO v_product_id FROM products WHERE name = 'Футболка базовая' LIMIT 1;
  IF v_product_id IS NULL THEN
    RETURN;
  END IF;

  INSERT INTO product_options (product_id, name, sort_order)
  VALUES (v_product_id, 'Размер', 0)
  RETURNING id INTO v_option_id;

  INSERT INTO product_option_values (option_id, value, sort_order) VALUES (v_option_id, 'S', 0) RETURNING id INTO v_s_id;
  INSERT INTO product_option_values (option_id, value, sort_order) VALUES (v_option_id, 'M', 1) RETURNING id INTO v_m_id;
  INSERT INTO product_option_values (option_id, value, sort_order) VALUES (v_option_id, 'L', 2) RETURNING id INTO v_l_id;

  INSERT INTO product_variants (product_id, sku, price, stock, is_default)
  VALUES (v_product_id, 'tee-s', 1999.00, 12, false) RETURNING id INTO v_variant_id;
  INSERT INTO product_variant_option_values VALUES (v_variant_id, v_s_id);

  INSERT INTO product_variants (product_id, sku, price, stock, is_default)
  VALUES (v_product_id, 'tee-m', 1999.00, 20, true) RETURNING id INTO v_variant_id;
  INSERT INTO product_variant_option_values VALUES (v_variant_id, v_m_id);

  INSERT INTO product_variants (product_id, sku, price, stock, is_default)
  VALUES (v_product_id, 'tee-l', 1999.00, 15, false) RETURNING id INTO v_variant_id;
  INSERT INTO product_variant_option_values VALUES (v_variant_id, v_l_id);

  UPDATE products SET has_variants = true, price = 1999.00, stock = 47 WHERE id = v_product_id;
END $$;
