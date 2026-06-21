-- Имя пользователя

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS name VARCHAR(255) NOT NULL DEFAULT '';

UPDATE users SET name = 'Администратор' WHERE email = 'admin@shop.local' AND name = '';
UPDATE users SET name = 'Анна' WHERE email = 'anna@shop.local' AND name = '';
UPDATE users SET name = 'Иван' WHERE email = 'ivan@shop.local' AND name = '';
UPDATE users SET name = 'Мария' WHERE email = 'maria@shop.local' AND name = '';
UPDATE users SET name = 'Дмитрий' WHERE email = 'dmitry@shop.local' AND name = '';
