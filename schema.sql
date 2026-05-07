-- Schema untuk Sistem Point Of Sales (POS)

-- Tabel Users
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE,
    role VARCHAR(20) DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'staff')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel User Login Logs
CREATE TABLE user_login_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    login_time TIMESTAMP NOT NULL,
    logout_time TIMESTAMP,
    duration_minutes INTEGER, -- Dihitung saat logout
    ip_address INET NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Application Logs
CREATE TABLE application_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(10) NOT NULL, -- GET, POST, etc.
    parameters JSONB, -- Parameter query atau path
    body JSONB, -- Body request
    ip_address INET NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Categories (Kategori Produk)
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Products (Produk)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    stock_quantity INTEGER DEFAULT 0 CHECK (stock_quantity >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Customers (Pelanggan)
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Discounts (Diskon)
CREATE TABLE discounts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (end_date > start_date)
);

-- Tabel Discount Rules (Aturan Diskon)
CREATE TABLE discount_rules (
    id SERIAL PRIMARY KEY,
    discount_id INTEGER REFERENCES discounts(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE, -- Diskon untuk produk tertentu
    type VARCHAR(20) NOT NULL CHECK (type IN ('buy_x_get_y', 'percentage_off', 'fixed_amount')),
    min_quantity INTEGER DEFAULT 1 CHECK (min_quantity > 0), -- Minimal jumlah beli untuk dapat diskon
    discount_value DECIMAL(10,2) NOT NULL CHECK (discount_value > 0), -- Nilai diskon: untuk buy_x_get_y adalah jumlah gratis, untuk percentage_off adalah persen, untuk fixed_amount adalah nominal
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Sales (Penjualan)
CREATE TABLE sales (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    subtotal DECIMAL(10,2) NOT NULL CHECK (subtotal >= 0), -- Total sebelum diskon dan pajak
    total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0), -- Total akhir setelah semua perhitungan
    tax_amount DECIMAL(10,2) DEFAULT 0 CHECK (tax_amount >= 0),
    discount_amount DECIMAL(10,2) DEFAULT 0 CHECK (discount_amount >= 0), -- Diskon manual
    discount_from_rules DECIMAL(10,2) DEFAULT 0 CHECK (discount_from_rules >= 0), -- Diskon dari aturan otomatis
    payment_method VARCHAR(50), -- cash, credit_card, etc.
    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Sale Items (Item dalam Penjualan)
CREATE TABLE sale_items (
    id SERIAL PRIMARY KEY,
    sale_id INTEGER REFERENCES sales(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0), -- Total sebelum diskon per item
    applied_discount_id INTEGER REFERENCES discount_rules(id) ON DELETE SET NULL,
    applied_discount_amount DECIMAL(10,2) DEFAULT 0 CHECK (applied_discount_amount >= 0),
    is_free BOOLEAN DEFAULT FALSE, -- Untuk menandai item gratis dari buy_x_get_y
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Suppliers (Pemasok)
CREATE TABLE suppliers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(100),
    contact_phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Inventory (Log Perubahan Stok)
CREATE TABLE inventory (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    quantity_change INTEGER NOT NULL, -- Positif untuk penambahan, negatif untuk pengurangan
    reason VARCHAR(255), -- purchase, sale, adjustment, etc.
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
);

-- Tabel Payments (Pembayaran)
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    sale_id INTEGER REFERENCES sales(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(50) NOT NULL, -- cash, credit_card, debit_card, etc.
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes untuk performa
CREATE INDEX idx_user_login_logs_user_id ON user_login_logs(user_id);
CREATE INDEX idx_user_login_logs_login_time ON user_login_logs(login_time);
CREATE INDEX idx_application_logs_user_id ON application_logs(user_id);
CREATE INDEX idx_application_logs_timestamp ON application_logs(timestamp);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_sales_customer_id ON sales(customer_id);
CREATE INDEX idx_sales_user_id ON sales(user_id);
CREATE INDEX idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX idx_sale_items_product_id ON sale_items(product_id);
CREATE INDEX idx_inventory_product_id ON inventory(product_id);
CREATE INDEX idx_payments_sale_id ON payments(sale_id);

-- Indexes tambahan untuk diskon
CREATE INDEX idx_discount_rules_discount_id ON discount_rules(discount_id);
CREATE INDEX idx_discount_rules_product_id ON discount_rules(product_id);
CREATE INDEX idx_sale_items_applied_discount_id ON sale_items(applied_discount_id);
