# POS Express - Point of Sales System

## Deskripsi

POS Express adalah sistem Point of Sales (POS) lengkap untuk minimarket yang dibangun dengan teknologi modern. Sistem ini menyediakan manajemen produk, kategori, pelanggan, diskon, penjualan, inventori, pembayaran, dan logging aktivitas. Dirancang untuk kemudahan penggunaan dengan API RESTful yang aman.

## Fitur Utama

- **Autentikasi & Otorisasi**: Sistem login/logout dengan JWT token
- **Manajemen Produk**: CRUD produk dengan kategori
- **Manajemen Pelanggan**: Data pelanggan untuk transaksi
- **Sistem Diskon**: Diskon otomatis berdasarkan aturan (buy X get Y, persentase, fixed amount)
- **Penjualan**: Proses penjualan dengan update inventori otomatis
- **Pembayaran**: Multiple metode pembayaran
- **Struk Penjualan**: API untuk generate struk detail
- **Logging**: Activity logging untuk audit trail
- **API RESTful**: Endpoint lengkap dengan response standar

## Teknologi yang Digunakan

- **Backend**: Node.js dengan Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Token)
- **Password Hashing**: bcryptjs
- **Database ORM**: pg-promise
- **Middleware**: Custom middleware untuk logging dan auth

## Persyaratan Sistem

- Node.js (versi 14 atau lebih baru)
- PostgreSQL (versi 12 atau lebih baru)
- npm atau yarn

## Instalasi

1. **Clone Repository**
   ```bash
   git clone https://github.com/aan-maryanto/posexpress.git
   cd posexpress
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Environment Variables**
   
   Buat file `.env` di root directory:
   ```env
   PORT=3000
   JWT_SECRET=your_jwt_secret_key_here
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=posexpress
   DB_USER=your_db_username
   DB_PASSWORD=your_db_password
   ```

4. **Setup Database**

   - Buat database PostgreSQL baru dengan nama `posexpress`
   - Jalankan script schema:
     ```bash
     psql -U your_db_username -d posexpress -f schema.sql
     ```
   - (Opsional) Jalankan seed data:
     ```bash
     psql -U your_db_username -d posexpress -f seed_categories_products.sql
     ```

## Menjalankan Aplikasi

1. **Development Mode**
   ```bash
   npm start
   ```
   Server akan berjalan di `http://localhost:3000`

2. **Production Mode**
   ```bash
   npm run prod
   ```

## Penggunaan API

### Authentication

- **Register**: `POST /auth/register`
- **Login**: `POST /auth/login`
- **Logout**: `POST /auth/logout`
- **Refresh Token**: `POST /auth/refresh`

### Contoh Request Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "password"}'
```

### Endpoints Utama

- **Users**: `GET/POST/PUT/DELETE /users`
- **Categories**: `GET/POST/PUT/DELETE /categories`
- **Products**: `GET/POST/PUT/DELETE /products`
- **Customers**: `GET/POST/PUT/DELETE /customers`
- **Discounts**: `GET/POST/PUT/DELETE /discounts`
- **Sales**: `GET/POST /sales`, `GET /sales/:id/receipt`
- **Payments**: `GET/POST /payments`
- **Inventory**: `GET /inventory`

### Testing API

Gunakan file `test.http` untuk testing endpoint dengan REST Client extension di VS Code.

## Struktur Database

Database terdiri dari tabel-tabel berikut:
- users: Data pengguna dan autentikasi
- login_logs: Log aktivitas login
- application_logs: Log semua aktivitas API
- categories: Kategori produk
- products: Data produk
- customers: Data pelanggan
- discounts: Aturan diskon
- discount_rules: Detail aturan diskon
- sales: Header penjualan
- sale_items: Detail item penjualan
- inventory: Stok produk
- payments: Data pembayaran

## Logging

Sistem mencatat semua aktivitas API ke tabel `application_logs` untuk audit trail. Log mencakup:
- Endpoint yang diakses
- Method HTTP
- Parameter dan body request
- User ID
- IP address
- Timestamp

## Kontribusi

Project ini dibuat oleh Aan Maryanto sebagai project pembelajaran dan demonstrasi teknologi Node.js dan PostgreSQL.

Untuk kontribusi:
1. Fork repository
2. Buat branch fitur baru
3. Commit perubahan
4. Push ke branch
5. Buat Pull Request

## Lisensi

Project ini menggunakan lisensi MIT. Lihat file LICENSE untuk detail lebih lanjut.

## Kontak

- **Pembuat**: Aan Maryanto
- **Email**: aanmaryanto.dev@gmail.com
- **GitHub**: https://github.com/aan-maryanto

---

**Catatan**: Pastikan database PostgreSQL sudah running sebelum menjalankan aplikasi. Gunakan tools seperti pgAdmin untuk manajemen database.</content>
<parameter name="filePath">/Users/aanmaryanto/Project/posexpress/README.md