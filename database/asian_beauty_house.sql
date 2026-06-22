CREATE DATABASE IF NOT EXISTS asian_beauty_house
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE asian_beauty_house;

SET NAMES utf8mb4;

DROP TABLE IF EXISTS tracking;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS cart;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'admin', 'manager', 'staff') NOT NULL DEFAULT 'staff',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category_id INT NULL,
  subcategory VARCHAR(160) NULL,
  price DECIMAL(10,2) NULL,
  price_text VARCHAR(80) NULL,
  quantity_value DECIMAL(10,2) NULL,
  quantity_text VARCHAR(80) NULL,
  expiry_text VARCHAR(80) NULL,
  image_url VARCHAR(255) NULL,
  description TEXT NULL,
  stock_status ENUM('In Stock', 'Low Stock', 'Out of Stock') NOT NULL DEFAULT 'In Stock',
  is_new_arrival TINYINT(1) DEFAULT 0,
  is_best_seller TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  order_code VARCHAR(80) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  address VARCHAR(255) NOT NULL,
  city VARCHAR(80) NOT NULL,
  country VARCHAR(80) NOT NULL,
  payment_method VARCHAR(100) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
  payment_status ENUM('Pending', 'Paid', 'Failed', 'Cancelled') NOT NULL DEFAULT 'Pending',
  stripe_session_id VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  price_text VARCHAR(80) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tracking (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  order_code VARCHAR(80) NOT NULL,
  status ENUM('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
  note VARCHAR(255) NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tracking_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO admins (full_name, email, password, role) VALUES
('Super Admin', 'admin@asianbeautyhouse.com', '$2a$10$vXjMdSD1BhXPXM5oUSKLfOQuTpYLFQyAv61XRFhUmY1ZGsbzm6bQG', 'super_admin'),
('Store Admin', 'storeadmin@asianbeautyhouse.com', '$2a$10$vXjMdSD1BhXPXM5oUSKLfOQuTpYLFQyAv61XRFhUmY1ZGsbzm6bQG', 'admin'),
('Inventory Manager', 'manager@asianbeautyhouse.com', '$2a$10$tdxJhir3OxbuGYxRLpzWQ.jHAuFxpJscwVEMK44z0eFDu6ySZjIiS', 'manager'),
('Support Staff', 'staff@asianbeautyhouse.com', '$2a$10$YlcV1s/qhIpQjqHOoLvlxequsyrnyuebiWNTdIIMKddv0gacSTsOq', 'staff');

INSERT INTO categories (name) VALUES
('Cleansers'),
('Toners / Essences / Pads'),
('Serums / Ampoules / Mists'),
('Creams / Gels / Moisturizers / Spot'),
('Eye Care'),
('Sunscreens'),
('Makeup'),
('Body Products'),
('Masks');

INSERT INTO products
  (category_id, subcategory, name, price, price_text, quantity_value, quantity_text, expiry_text, image_url, description, stock_status, is_new_arrival, is_best_seller)
VALUES
  (1, 'Oil Cleansers', 'Apieu deep', 650.00, '650', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Oil Cleansers', 'Hayyah water', 850.00, '850', 1.00, '1', '27', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Oil Cleansers', 'softimo', 1100.00, '1100', 2.00, '2', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Oil Cleansers', 'anua mini', 300.00, '300', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Balm Cleansers', 'Hur الاسود', 850.00, '850', 2.00, '2', '28/27', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Balm Cleansers', 'Hur البينك', 850.00, '850', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Balm Cleansers', 'Heimish', 850.00, '850', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Balm Cleansers', 'heimish 50gm', 500.00, '500', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Balm Cleansers', 'Tirtir', 650.00, '650', 3.00, '3', '2027 & 2026', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Balm Cleansers', 'biodace pads', 1150.00, '1150', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Balm Cleansers', 'dr althea hyaluronic', 950.00, '950', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Foam Cleansers', 'April skin', 850.00, '850', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Foam Cleansers', 'face shop', 650.00, '650', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Foam Cleansers', 'biodance', 850.00, '850', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Foam Cleansers', 'nineless azelic acid', 250.00, '250', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Foam Cleansers', 'skin 1004 ابيض', 850.00, '850', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Foam Cleansers', 'farmstead green tea', 400.00, '400', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Foam Cleansers', 'Anua full', 800.00, '800', 2.00, '2', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Foam Cleansers', 'skin 1004 بنى', 850.00, '850', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Powder Cleansers', 'Anua rice', 850.00, '850', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (1, 'Powder Cleansers', 'Tir tir hydro', 850.00, '850', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),

  (2, NULL, 'Medicube pdrn peptide', 1100.00, '1100', 1.00, '1', '08/2026', NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'medicube cica', 1100.00, '1100', 1.00, '1', '11/2026', NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'iam from', 520.00, '520', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'Round lab', 700.00, '700', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'الياباني الأصفر فيتامين c', 800.00, '800', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'VT pdrn', 1200.00, '1200/1150', 2.00, '2', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'Salmon caring', 400.00, '400', 4.00, '3 partial + 1 full', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'Nineless azelaic mini', 300.00, '300', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'skin1004 centella toner', 350.00, '350', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'fully toner', NULL, NULL, 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'anua rice toner', 1250.00, '1250', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (2, NULL, 'numbuzin essence', 1300.00, '1300', 2.00, '2', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (2, 'Pads', 'z piderm egf skin barrier', 250.00, '250', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (2, 'Pads', 'Skin food carrot', 900.00, '900', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (2, 'Pads', 'Biodance collagen', 1250.00, '1250', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (2, 'Pads', 'Abib heartleaf', 950.00, '950', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),

  (3, NULL, 'Medicube pdrn serum mist', 570.00, '570', NULL, 'partial', '2027', NULL, NULL, 'In Stock', 0, 0),
  (3, NULL, 'Skin food carrot mini', 300.00, '300', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'Aplb aha bha', 550.00, '550', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'Aplb tranexamic', 650.00, '650', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'aplb glutathione', 650.00, '650', NULL, NULL, NULL, NULL, NULL, 'In Stock', 0, 0),
  (3, NULL, 'Goodal vit c mini', 500.00, '500', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'VT reedle shot 100', 1250.00, '1250 sale', 3.00, '3', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'VT reedle shot hydrop', 1400.00, '1400', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'Scinic hyalu shot', 800.00, '800', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'vt reedle shot 300', 1400.00, '1400', 3.00, '3', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'VT Reedle shot 100', 75.00, '75', 4.00, '4', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'VT Reedle shot 100 pink', 75.00, '75', 3.00, '3', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'mary & may Niacinamide', 200.00, '200', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'VT redlshot الأحمر 100', 1350.00, '1350', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'skin 1004 brightening serum', NULL, NULL, NULL, 'partial', '2028', NULL, NULL, 'In Stock', 0, 0),
  (3, NULL, 'purito centella', 250.00, '250', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'VT azelic acid', 1000.00, '1000', 2.00, '2', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'medicube serum pore', 900.00, '900', 4.00, '4', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'VT redlshot pink 300', 1450.00, '1450', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'skin1004 pink serum', 500.00, '500', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'skin1004 centella serum', 500.00, '500', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'skin1004 green serum', 500.00, '500', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'arencia red serum', 950.00, '950', 3.00, '3', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'april skin txa', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'In Stock', 0, 0),
  (3, NULL, 'd alba first spray 50 ml', NULL, NULL, 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'medicube kojic acid', 1050.00, '1050', 2.00, '2', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'axisy glow serum', 800.00, '800', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'eqqualberry vitamin', 1100.00, '1100', 2.00, '2', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'fully green tomato', 950.00, '950', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'celimax retinol shot', 900.00, '900', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'medicube pdrn shot 7500', NULL, NULL, 2.00, '2', NULL, NULL, NULL, 'Low Stock', 0, 0),

  (4, NULL, 'Round lab soothing gel', 800.00, '800', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'kain green calm aqua', 800.00, '800', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'Dr. Ceuracle cica gel', 900.00, '900', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'B.lab apple cera calming', 750.00, '750', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'Ablap glutathione & Niacinamide', 750.00, '750', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'spot treatment skin 1004', 600.00, '600', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'dr althea aqua', 1000.00, '1000', 2.00, '2', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'celimax pore', 850.00, '850', 2.00, '2', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'VT spot treatment', 750.00, '750', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'black snail pocket', 150.00, '150', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'beauty of joseon bean', 900.00, '900', 1.00, '1', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'medicube vit capsule', 1200.00, '1200', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'dr althea reju', 1100.00, '1100', 2.00, '2', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (4, NULL, 'purito bambo', 950.00, '950', 2.00, '2', '2028', NULL, NULL, 'Low Stock', 0, 0),

  (5, NULL, 'Mary&may full', 600.00, '600', 5.00, '5', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (5, NULL, 'Mary&may', 250.00, '250', 17.00, '17', '2028', NULL, NULL, 'In Stock', 0, 0),
  (5, NULL, 'K-secret retinal', 850.00, '850', 6.00, '6', '2028', NULL, NULL, 'In Stock', 0, 0),
  (5, NULL, 'Some by me retinol', 850.00, '850', 1.50, '1.5', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (5, NULL, 'Able glutathione', NULL, NULL, 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (5, NULL, 'medicube pdrn', NULL, NULL, 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (5, NULL, 'Abib pdrn eye patch', 1000.00, '1000', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),

  (6, NULL, 'the skin house', 400.00, '400', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (6, NULL, 'mary & may mini', 200.00, '200', 1.00, '1', '2026', NULL, NULL, 'Low Stock', 0, 0),
  (6, NULL, 'goodal', 750.00, '750', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (6, NULL, 'mixson sun serum', 850.00, '850', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (6, NULL, 'house of hur sun fluid اصفر', 800.00, '800', 2.00, '2', NULL, NULL, NULL, 'Low Stock', 0, 0),
  (6, NULL, 'Lagom', 700.00, '700', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (6, 'Sun sticks', 'dewy tree', 600.00, '600', 1.00, '1', '11/2026', NULL, NULL, 'Low Stock', 0, 0),
  (6, 'Sun sticks', 'b.lab 15 gm دهنية', 500.00, '500', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (6, 'Sun sticks', 'b.lab 21 gm مرطب', 650.00, '650', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (6, 'Sun sticks', 'pdrn stick balm', 850.00, '850', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (6, 'Sun sticks', 'Abib airy stick', 850.00, '850', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (6, 'Sun cushions', 'Either cushion', 500.00, '500', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (6, 'Sun cushions', 'tocobo sun Cushing', 850.00, '850', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),

  (7, NULL, 'pudaier 6', 350.00, '350', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (7, NULL, 'eyeliner handiyan 3', 250.00, '250', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (7, NULL, 'Roso', 250.00, '250', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (7, NULL, 'pudaire 6', 300.00, '300', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (7, NULL, 'pink flashs02', 220.00, '220', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (7, NULL, 'either cushion', 500.00, '500', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),

  (8, NULL, 'hand cream', 180.00, '180', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (8, NULL, 'medicube body peeling', 1100.00, '1100', 4.00, '4', '2028', NULL, NULL, 'Low Stock', 0, 0),

  (9, NULL, 'skin1004 centella', 150.00, '150', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'vt hydrogel', 250.00, '250', 3.00, '3', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'medicube hydrogel pdrn', 250.00, '250', 3.00, '3', '2026', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'round lab hydro gel', 250.00, '250', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'fully modeling mask', 250.00, '250', 2.00, '2', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'dr althea calming mask', 200.00, '200', 4.00, '4', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'aplb glutahione', 100.00, '100', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'Aprilskin peel off', 800.00, '800', 1.00, '1', '07/2026', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'skin1004 clay mask', 800.00, '800', 2.00, '2', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'beauty of joseon red bean', 1200.00, '1200', 1.00, '1', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'medicube wrapping mask', 1050.00, '1050', 2.00, '2', '2028', NULL, NULL, 'Low Stock', 0, 0),
  (9, NULL, 'isntree mask mini', 220.00, '220', 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),

  (3, NULL, 'k secret collagen', NULL, NULL, 1.00, '1', '2027', NULL, NULL, 'Low Stock', 0, 0),
  (3, NULL, 'k secret capsules', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'In Stock', 0, 0);
