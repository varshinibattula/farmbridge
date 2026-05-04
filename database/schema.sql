-- ============================================
--  FarmBridge Database Schema
--  Run this FIRST in MySQL Workbench
-- ============================================

CREATE DATABASE IF NOT EXISTS farmbridge CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE farmbridge;

-- Users (farmers + buyers)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('farmer','buyer') NOT NULL,
    phone VARCHAR(15) DEFAULT '',
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Farm profiles
CREATE TABLE IF NOT EXISTS farms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id INT NOT NULL,
    farm_name VARCHAR(150) NOT NULL,
    description TEXT,
    location VARCHAR(200) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Products
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id INT NOT NULL,
    farm_id INT DEFAULT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    category ENUM('Vegetables','Fruits','Pulses','Dairy','Grains','Others') NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    unit VARCHAR(20) DEFAULT 'kg',
    stock_quantity INT DEFAULT 0,
    season ENUM('All Year','Summer','Winter','Monsoon','Spring') DEFAULT 'All Year',
    tags VARCHAR(500) DEFAULT '',
    image_url VARCHAR(1000) DEFAULT '',
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL
);

-- Cart
CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    buyer_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    buyer_id INT NOT NULL,
    farmer_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    delivery_address TEXT NOT NULL,
    order_notes TEXT,
    status ENUM('Pending','Confirmed','Processing','Shipped','Delivered','Cancelled') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price_at_order DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
--  SAMPLE DATA
--  Password for both demo accounts = "password123"
--  (bcrypt hash below)
-- ============================================

-- Demo accounts  (password = "password123")
INSERT INTO users (name, email, password, role, phone, address) VALUES
('Ramu Reddy',    'farmer@test.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'farmer', '9876543210', 'Guntur, Andhra Pradesh'),
('Krishna Kumar', 'buyer@test.com',  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer',  '9123456789', 'Vijayawada, Andhra Pradesh'),
-- Extra farmers so products show different names
('Lakshmi Devi',   'farmer2@test.com','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','farmer','9812345678','Vijayawada, AP'),
('Suresh Rao',     'farmer3@test.com','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','farmer','9823456789','Guntur, AP'),
('Anitha Goud',    'farmer4@test.com','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','farmer','9834567890','Krishna District, AP'),
('Bhaskar Naidu',  'farmer5@test.com','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','farmer','9845678901','Nellore, AP');

INSERT INTO farms (farmer_id, farm_name, description, location) VALUES
(1, 'Reddy Organic Farm',    'Fresh organic vegetables from Guntur',          'Guntur, AP'),
(3, 'Lakshmi Green Farms',   'Seasonal fruits and vegetables',                'Vijayawada, AP'),
(4, 'Suresh Natural Farm',   'Natural pulses and grains',                     'Guntur, AP'),
(5, 'Anitha Dairy Farm',     'Pure dairy products',                           'Krishna District, AP'),
(6, 'Bhaskar Agro Farm',     'Honey, turmeric and spices',                    'Nellore, AP');

INSERT INTO products (farmer_id, farm_id, name, description, category, price, unit, stock_quantity, season, tags, image_url) VALUES
-- Vegetables (farmer 1 – Ramu Reddy)
(1,1,'Organic Tomatoes',   'Fresh red tomatoes, hand-picked daily',         'Vegetables', 45.00,'kg',    80,'All Year','organic,fresh,tomatoes',  'https://plus.unsplash.com/premium_photo-1661811820259-2575b82101bf?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8dG9tYXRvfGVufDB8fDB8fHww'),
(1,1,'Organic Potatoes',   'Farm-fresh potatoes, ideal for curries',        'Vegetables', 40.00,'kg',    60,'All Year','organic,potatoes',        'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format'),
(1,1,'Fresh Onions',       'Crisp red onions freshly harvested',            'Vegetables', 35.00,'kg',    90,'All Year','organic,fresh,onions',    'https://images.unsplash.com/photo-1620574387735-3624d75b2dbc?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8b25pb25zfGVufDB8fDB8fHww'),
(1,1,'Green Chillies',     'Spicy green chillies, freshly picked',          'Vegetables', 60.00,'kg',    40,'All Year','spicy,chillies,fresh',    'https://media.istockphoto.com/id/1426484162/photo/farm-fresh-organic-green-chili-peppers-freshly-harvested-healthy-and-spicy-chilies-in-a.webp?a=1&b=1&s=612x612&w=0&k=20&c=BJeGHOjjmv1oaX1mkPWqgGmI6Pk57b61EnRjz7wadhM='),
(1,1,'Brinjal / Eggplant', 'Purple brinjals grown without pesticides',      'Vegetables', 30.00,'kg',    50,'All Year','organic,brinjal',         'https://images.unsplash.com/photo-1613881553903-4543f5f2cac9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8YnJpbmphbHxlbnwwfHwwfHx8MA%3D%3D'),
(3,2,'Fresh Spinach',      'Tender spinach leaves, rich in iron',           'Vegetables', 25.00,'bundle',30,'Winter', 'healthy,spinach,greens',  'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&auto=format'),
-- Fruits (farmer 3 – Suresh Rao)
(4,3,'Alphonso Mangoes',   'Premium Alphonso mangoes, king of fruits',      'Fruits',    120.00,'dozen', 25,'Summer','mango,alphonso,sweet',    'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&auto=format'),
(4,3,'Fresh Bananas',      'Yellow ripe bananas, naturally grown',          'Fruits',     40.00,'dozen', 60,'All Year','banana,fresh,sweet',     'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=600&auto=format'),
(4,3,'Sweet Guava',        'Crunchy green guavas with sweet pulp',          'Fruits',     50.00,'kg',    35,'Winter','guava,sweet,vitamin-c',   'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?w=600&auto=format'),
(3,2,'Papaya',             'Ripe golden papayas rich in vitamins',          'Fruits',     35.00,'piece', 45,'Summer','papaya,healthy,tropical', 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=600&auto=format'),
-- Pulses (farmer 4 – Anitha Goud)
(4,3,'Toor Dal',           'Golden split pigeon peas, freshly milled',      'Pulses',     95.00,'kg',    70,'All Year','toor,dal,protein',        'https://plus.unsplash.com/premium_photo-1701064865147-48dcd4d63015?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTN8fHRvb3IlMjBkYWx8ZW58MHx8MHx8fDA%3D'),
(4,3,'Moong Dal',          'Green moong beans, ideal for khichdi',          'Pulses',    110.00,'kg',    55,'All Year','moong,lentils,healthy',   'https://media.istockphoto.com/id/1216151108/photo/yellow-moong-mung-dal-lentil-pulse-bean-in-glass-bowl-on-white-background.webp?a=1&b=1&s=612x612&w=0&k=20&c=trsaTC0X_owo_NH26LMWm9Allvl6YOExoWRo3_kTsyQ='),
(1,1,'Chana Dal',          'Split chickpeas, perfect for snacks',           'Pulses',     85.00,'kg',    65,'All Year','chana,chickpeas',         'https://plus.unsplash.com/premium_photo-1674025748666-9ac6c8a7ab3d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8Y2hhbmElMjBkYWx8ZW58MHx8MHx8fDA%3D'),
-- Dairy (farmer 5 – Bhaskar Naidu)
(5,4,'Fresh Cow Milk',     'Pure A2 cow milk, collected every morning',     'Dairy',      60.00,'litre', 100,'All Year','milk,fresh,a2,organic',  'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format'),
(5,4,'Desi Ghee',          'Pure handmade desi ghee from grass-fed cows',   'Dairy',     550.00,'500g',  20,'All Year','ghee,pure,desi,organic',  'https://images.unsplash.com/photo-1605880980331-20a711b27338?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGdoZWV8ZW58MHx8MHx8fDA%3D'),
(5,4,'Farm Curd / Yogurt', 'Thick creamy curd set fresh daily',             'Dairy',      40.00,'kg',    40,'All Year','curd,yogurt,probiotic',   'https://images.unsplash.com/photo-1562114808-b4b33cf60f4f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8eW9ndXJ0fGVufDB8fDB8fHww'),
-- Grains (farmer 3)
(3,2,'Sona Masuri Rice',   'Premium Sona Masuri rice from Andhra farms',    'Grains',     65.00,'kg',    200,'All Year','rice,sona-masuri,premium','https://images.unsplash.com/photo-1516684732162-798a0062be99?w=600&auto=format'),
(3,2,'Wheat Flour (Atta)', 'Freshly ground whole wheat atta','Grains', 45.00,'kg',150,'All Year','wheat,atta,flour','https://images.unsplash.com/photo-1627735483792-233bf632619b?w=600&auto=format&fit=crop&q=60'),
-- Others (farmer 6 – Bhaskar Naidu)
(6,5,'Raw Turmeric',       'Fresh raw turmeric root, packed with curcumin', 'Others',     80.00,'kg',    30,'Winter','turmeric,haldi,organic',  'https://media.istockphoto.com/id/894172672/photo/turmeric-powder-in-ceramic-bowl-with-raw-dried-turmeric-over-plain-background.webp?a=1&b=1&s=612x612&w=0&k=20&c=gYUwp6rkRGru410zsM8IlOweWHV5NwJkr5WbJJid1PY='),
(6,5,'Organic Honey',      'Pure wildflower honey from forest hives',       'Others',    320.00,'500g',  15,'All Year','honey,pure,organic,wild', 'https://images.unsplash.com/photo-1654515722385-c684c5331c04?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8aG9uZXl8ZW58MHx8MHx8fDA%3D');