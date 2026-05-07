-- Seed data untuk tabel categories dan products
-- Gunakan file ini untuk mengisi data awal produk minimarket.

-- Categories
INSERT INTO categories (id, name, description, created_at)
VALUES
  (1, 'Minuman', 'Minuman kemasan dan sirup', CURRENT_TIMESTAMP),
  (2, 'Makanan Ringan', 'Snack, keripik, biskuit, dan cokelat', CURRENT_TIMESTAMP),
  (3, 'Makanan Siap Saji', 'Makanan beku dan siap santap', CURRENT_TIMESTAMP),
  (4, 'Bumbu & Bahan Dapur', 'Bumbu masak, minyak, saus, dan tepung', CURRENT_TIMESTAMP),
  (5, 'Perawatan Tubuh', 'Sabun, sampo, pasta gigi, dan deodorant', CURRENT_TIMESTAMP),
  (6, 'Perawatan Rumah', 'Pembersih, deterjen, dan perlengkapan rumah', CURRENT_TIMESTAMP),
  (7, 'Rokok & Vape', 'Produk rokok dan aksesori vape', CURRENT_TIMESTAMP),
  (8, 'Bayi & Anak', 'Popok, susu bayi, dan snack anak', CURRENT_TIMESTAMP);

-- Products
INSERT INTO products (name, description, price, category_id, stock_quantity, created_at, updated_at)
VALUES
  ('Air Mineral 600ml', 'Air minum dalam kemasan 600ml', 3000.00, 1, 120, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Teh Botol 350ml', 'Minuman teh siap minum', 5500.00, 1, 80, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Aqua Gelas 220ml', 'Air mineral kemasan gelas sekali pakai', 2500.00, 1, 100, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Coca-Cola 330ml', 'Minuman bersoda Coca-Cola', 9000.00, 1, 60, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Fanta 330ml', 'Minuman bersoda rasa jeruk', 9000.00, 1, 60, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Le Minerale 600ml', 'Air mineral botol 600ml', 3500.00, 1, 90, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Chitato Original 68g', 'Keripik kentang rasa original', 12000.00, 2, 40, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Lays BBQ 68g', 'Keripik kentang rasa BBQ', 12000.00, 2, 40, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Tango Wafer 120g', 'Wafer coklat isi dua', 9500.00, 2, 45, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('SilverQueen 65g', 'Cokelat batangan', 18000.00, 2, 30, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('KitKat 2 Finger', 'Cokelat wafer KitKat 2 finger', 8000.00, 2, 50, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Nabati Wafer 120g', 'Wafer krim cokelat', 9500.00, 2, 35, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Indomie Goreng', 'Mie instan rasa goreng', 3500.00, 3, 160, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Nugget Ayam 250g', 'Nugget ayam beku', 20000.00, 3, 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Sosis Sapi 200g', 'Sosis sapi kemasan', 22000.00, 3, 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Pizza Beku Mini', 'Pizza beku siap panggang', 28000.00, 3, 15, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Kornet Sapi 180g', 'Kornet sapi kaleng', 17000.00, 3, 30, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Susu UHT Full Cream 1L', 'Susu UHT untuk kebutuhan sehari-hari', 18000.00, 3, 45, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Minyak Goreng 1L', 'Minyak goreng kemasan 1 liter', 24000.00, 4, 70, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Beras Premium 5kg', 'Beras premium untuk keluarga', 95000.00, 4, 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Kecap Manis 550ml', 'Kecap manis botol', 18000.00, 4, 50, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Mie Sedap Kari Ayam', 'Mie instant rasa kari ayam', 3500.00, 4, 90, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Gula Pasir 1kg', 'Gula pasir kemasan 1 kg', 16000.00, 4, 60, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Susu Formula 800g', 'Susu bayi formula untuk 0-6 bulan', 135000.00, 8, 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Popok Bayi Size M', 'Popok sekali pakai untuk bayi ukuran M', 65000.00, 8, 35, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Sabun Mandi 70g', 'Sabun mandi batang', 7000.00, 5, 55, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Sampo 200ml', 'Sampo pembersih rambut', 18000.00, 5, 45, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Pasta Gigi 100g', 'Pasta gigi anti karang', 15000.00, 5, 50, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Detergent Cair 900ml', 'Detergent cair untuk pakaian', 21000.00, 6, 40, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Pewangi Pakaian 800ml', 'Pewangi pakaian konsentrat', 16000.00, 6, 35, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Tissue Toilet 4 Roll', 'Tissue toilet 4 gulung', 12000.00, 6, 80, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Rokok Filter 20', 'Rokok filter isi 20 batang', 26000.00, 7, 50, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Rokok Mild 16', 'Rokok mild isi 16 batang', 24000.00, 7, 40, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Snack Bayi 60g', 'Camilan sehat untuk bayi', 9500.00, 8, 30, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
