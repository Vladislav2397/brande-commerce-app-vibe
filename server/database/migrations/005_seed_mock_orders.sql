-- Демо-пользователи и моковые заказы для аналитики и тестирования
-- Пароль для всех demo-пользователей: user123

INSERT INTO users (email, password_hash, role) VALUES
  ('anna@shop.local', '$2b$10$067ftvDiNo6NQC014qPAXecWPEAKewQhrYq15KxWJreRsIr11i0qe', 'user'),
  ('ivan@shop.local', '$2b$10$067ftvDiNo6NQC014qPAXecWPEAKewQhrYq15KxWJreRsIr11i0qe', 'user'),
  ('maria@shop.local', '$2b$10$067ftvDiNo6NQC014qPAXecWPEAKewQhrYq15KxWJreRsIr11i0qe', 'user'),
  ('dmitry@shop.local', '$2b$10$067ftvDiNo6NQC014qPAXecWPEAKewQhrYq15KxWJreRsIr11i0qe', 'user')
ON CONFLICT (email) DO NOTHING;

DO $$
DECLARE
  v_user_id INT;
  v_order_id INT;
BEGIN
  -- Anna: pending (2 дня назад)
  SELECT id INTO v_user_id FROM users WHERE email = 'anna@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'pending',
      13998.00,
      'г. Москва, ул. Тверская, д. 10, кв. 5',
      NOW() - INTERVAL '2 days'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 1, 1, 4999.00),
      (v_order_id, 2, 1, 8999.00);
  END IF;

  -- Anna: completed (15 дней назад)
  SELECT id INTO v_user_id FROM users WHERE email = 'anna@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'completed',
      6998.00,
      'г. Москва, ул. Тверская, д. 10, кв. 5',
      NOW() - INTERVAL '15 days'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 3, 2, 3499.00);
  END IF;

  -- Ivan: processing (3 дня назад)
  SELECT id INTO v_user_id FROM users WHERE email = 'ivan@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'processing',
      15999.00,
      'г. Санкт-Петербург, Невский пр., д. 25',
      NOW() - INTERVAL '3 days'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 4, 1, 15999.00);
  END IF;

  -- Ivan: completed (25 дней назад)
  SELECT id INTO v_user_id FROM users WHERE email = 'ivan@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'completed',
      7398.00,
      'г. Санкт-Петербург, Невский пр., д. 25',
      NOW() - INTERVAL '25 days'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 5, 1, 1899.00),
      (v_order_id, 6, 1, 5499.00);
  END IF;

  -- Maria: completed (7 дней назад)
  SELECT id INTO v_user_id FROM users WHERE email = 'maria@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'completed',
      8798.00,
      'г. Казань, ул. Баумана, д. 12',
      NOW() - INTERVAL '7 days'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 7, 1, 3299.00),
      (v_order_id, 1, 1, 4999.00),
      (v_order_id, 5, 1, 1899.00);
  END IF;

  -- Maria: cancelled (5 дней назад)
  SELECT id INTO v_user_id FROM users WHERE email = 'maria@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'cancelled',
      4999.00,
      'г. Казань, ул. Баумана, д. 12',
      NOW() - INTERVAL '5 days'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 1, 1, 4999.00);
  END IF;

  -- Dmitry: pending (сегодня)
  SELECT id INTO v_user_id FROM users WHERE email = 'dmitry@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'pending',
      6798.00,
      'г. Новосибирск, ул. Ленина, д. 8, оф. 301',
      NOW() - INTERVAL '6 hours'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 7, 1, 3299.00),
      (v_order_id, 3, 1, 3499.00);
  END IF;

  -- Dmitry: processing (10 дней назад)
  SELECT id INTO v_user_id FROM users WHERE email = 'dmitry@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'processing',
      8999.00,
      'г. Новосибирск, ул. Ленина, д. 8, оф. 301',
      NOW() - INTERVAL '10 days'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 2, 1, 8999.00);
  END IF;

  -- Dmitry: completed (20 дней назад)
  SELECT id INTO v_user_id FROM users WHERE email = 'dmitry@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'completed',
      9998.00,
      'г. Новосибирск, ул. Ленина, д. 8, оф. 301',
      NOW() - INTERVAL '20 days'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 1, 2, 4999.00);
  END IF;

  -- Ivan: pending (12 дней назад)
  SELECT id INTO v_user_id FROM users WHERE email = 'ivan@shop.local';
  IF v_user_id IS NOT NULL THEN
    INSERT INTO orders (user_id, status, total, shipping_address, created_at)
    VALUES (
      v_user_id,
      'pending',
      5499.00,
      'г. Санкт-Петербург, Невский пр., д. 25',
      NOW() - INTERVAL '12 days'
    )
    RETURNING id INTO v_order_id;

    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES
      (v_order_id, 6, 1, 5499.00);
  END IF;
END $$;
