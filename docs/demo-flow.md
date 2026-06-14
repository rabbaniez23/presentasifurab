# Demo Flow Furab Backend Microservice

## 1. Tujuan Dokumen

Dokumen ini menjelaskan alur demo Furab berdasarkan backend yang benar-benar ada saat ini.

Demo dibuat realistis agar tidak memaksa service yang belum siap, tidak menambah service baru, dan tetap dapat menunjukkan konsep cloud microservice.

---

## 2. Prinsip Demo

Prinsip demo:

```text
Demo harus mengikuti service yang ada di backend
Demo utama memakai service paling matang
Service stub tidak dipaksa menjadi full flow
Food-order full flow hanya dilakukan setelah handler diperbaiki
Dashboard/data warehouse tidak dianggap sebagai analytics-service karena service tersebut tidak ada
Kafka/RabbitMQ tidak diklaim aktif jika belum dijalankan
```

---

## 3. Alur Besar Demo

Alur besar presentasi:

```text
1. Tampilkan arsitektur 1 gateway + 23 service
2. Tampilkan service list sesuai backend
3. Tampilkan GitHub Actions CI/CD
4. Tampilkan Azure Container Apps
5. Tampilkan health check semua service
6. Demo Furab Ride
7. Demo Furab Pay
8. Demo Settlement dan Wallet
9. Demo FurabFood bagian Merchant/Menu
10. Demo dashboard/reporting dari PostgreSQL
11. Demo OpenTelemetry jika sudah dipasang
```

---

## 4. Pre-Demo Fix yang Wajib

Sebelum demo, ada beberapa hal yang perlu diperbaiki.

### 4.1 API Gateway `/health/all`

Saat ini API Gateway adalah reverse proxy dan belum punya `/health/all`.

Tambahkan endpoint:

```text
GET /health/all
```

Tujuan:

```text
Menampilkan status 23 service sekaligus.
```

Contoh response:

```json
{
  "auth-service": "UP",
  "user-service": "UP",
  "driver-service": "UP",
  "ride-order-service": "UP",
  "food-order-service": "UP",
  "payment-service": "UP",
  "wallet-service": "UP",
  "settlement-service": "UP",
  "merchant-service": "UP",
  "menu-service": "UP",
  "cart-service": "UP",
  "matching-service": "UP",
  "pricing-service": "UP",
  "location-service": "UP",
  "promo-service": "UP",
  "notification-service": "UP",
  "otp-service": "UP",
  "rating-service": "UP",
  "review-service": "UP",
  "chat-service": "UP",
  "email-service": "UP",
  "emergency-service": "UP",
  "audit-log-service": "UP"
}
```

Catatan:

```text
Jika ada service yang endpoint health-nya belum jelas, beri status UNKNOWN atau NOT_CONFIGURED, jangan dipaksa UP.
```

---

### 4.2 Standarisasi `/health`

Karena Dockerfile memakai:

```text
http://localhost:8080/health
```

Maka setiap service sebaiknya memiliki:

```text
GET /health
```

Jika service sudah punya:

```text
GET /api/v1/{service}/health
```

biarkan tetap ada, tetapi tambahkan root `/health` juga.

---

### 4.3 API Gateway `/version`

Tambahkan endpoint:

```text
GET /version
```

Response:

```json
{
  "service": "api-gateway",
  "version": "1.0.0",
  "environment": "demo"
}
```

Tujuan:

```text
Memudahkan pembuktian deployment dan CI/CD.
```

---

### 4.4 Food-order Handler

Jika ingin mendemokan full FurabFood, perbaiki `food-order-service` terlebih dahulu.

Minimal endpoint yang perlu dibuat:

```text
POST /api/v1/foodorders/
GET /api/v1/foodorders/{orderID}
PUT /api/v1/foodorders/{orderID}/confirm
PUT /api/v1/foodorders/{orderID}/preparing
PUT /api/v1/foodorders/{orderID}/ready
PUT /api/v1/foodorders/{orderID}/complete
PUT /api/v1/foodorders/{orderID}/cancel
```

Jika belum diperbaiki, jangan demo full food order. Demo FurabFood cukup melalui merchant-service dan menu-service.

---

## 5. Demo 1 — CI/CD GitHub Actions

### Tujuan

Membuktikan bahwa perubahan kode dapat memicu pipeline otomatis.

### Alur

```text
Developer push kode
        ↓
GitHub Actions berjalan
        ↓
Unit test
        ↓
Build Docker image
        ↓
Push image ke registry
        ↓
Deploy ke Azure Container Apps
        ↓
Health check
```

### Yang Ditampilkan

```text
Repository GitHub
Folder .github/workflows
Run pipeline yang berhasil
Stage test berhasil
Stage build berhasil
Stage deploy berhasil
Stage health check berhasil
```

### Narasi

```text
CI/CD Furab menggunakan GitHub Actions. Ketika ada perubahan kode dan dilakukan push ke branch utama, pipeline akan menjalankan test, build Docker image, push image ke registry, deploy ke Azure Container Apps, lalu melakukan health check.
```

---

## 6. Demo 2 — Azure Container Apps

### Tujuan

Membuktikan microservice berjalan di cloud.

### Yang Ditampilkan

```text
Resource group Azure
Container Apps per service
Revision aktif
Environment variable service URL
Logs sederhana
```

### Pembagian 5 Akun Azure

```text
Akun 1: api-gateway, auth-service, user-service, otp-service
Akun 2: driver-service, location-service, ride-order-service, matching-service, pricing-service, emergency-service
Akun 3: merchant-service, menu-service, cart-service, food-order-service, promo-service
Akun 4: payment-service, wallet-service, settlement-service
Akun 5: notification-service, email-service, chat-service, rating-service, review-service, audit-log-service, furab-dashboard
```

Catatan:

```text
furab-dashboard bukan backend microservice.
Dashboard hanya interface presentasi/reporting.
```

---

## 7. Demo 3 — Health Check Semua Service

### Tujuan

Membuktikan 23 service existing dapat diverifikasi.

### Endpoint

```text
GET /health/all
```

### Narasi

```text
Endpoint /health/all digunakan untuk memverifikasi status seluruh service Furab yang ada di backend. Beberapa service sudah fungsional, sementara sebagian service masih health-only. Dengan cara ini, demo tetap jujur karena tidak mengklaim semua service memiliki full business flow.
```

---

## 8. Demo 4 — Furab Ride Flow

### Tujuan

Membuktikan fitur Furab Ride berjalan menggunakan service paling matang.

### Service yang Terlibat

```text
api-gateway
ride-order-service
driver-service
location-service
payment-service
settlement-service
wallet-service
```

Catatan:

```text
matching-service belum digunakan untuk auto-matching karena handler masih stub.
Driver assignment dilakukan melalui endpoint assign di ride-order-service.
```

---

### 8.1 Create Driver

Endpoint:

```text
POST /api/v1/drivers/
```

Contoh body:

```json
{
  "name": "Driver Demo",
  "phone": "081234567890",
  "vehicle_type": "motorcycle",
  "vehicle_number": "D 1234 ABC"
}
```

Tujuan:

```text
Membuat data driver untuk demo.
```

---

### 8.2 Update Driver Location

Endpoint:

```text
PUT /api/v1/drivers/{driverID}/location
```

atau jika menggunakan location-service:

```text
POST /api/v1/locations/update
```

Contoh body:

```json
{
  "driver_id": "DRIVER_ID",
  "latitude": -6.9147,
  "longitude": 107.6098
}
```

Tujuan:

```text
Menunjukkan driver memiliki koordinat.
```

---

### 8.3 Create Ride Order

Endpoint:

```text
POST /api/v1/rides/
```

Contoh body:

```json
{
  "user_id": "USER_ID",
  "pickup_location": {
    "latitude": -6.9147,
    "longitude": 107.6098,
    "address": "UPI Bandung"
  },
  "dropoff_location": {
    "latitude": -6.9000,
    "longitude": 107.6180,
    "address": "Cihampelas"
  }
}
```

Expected result:

```text
Ride order dibuat dengan status PENDING.
Fare dihitung langsung oleh ride-order-service.
```

---

### 8.4 Assign Driver ke Ride Order

Endpoint:

```text
PUT /api/v1/rides/{orderID}/assign
```

Contoh body:

```json
{
  "driver_id": "DRIVER_ID"
}
```

Expected result:

```text
Ride order berubah menjadi ASSIGNED.
```

Narasi:

```text
Pada demo ini, driver assignment dilakukan secara manual melalui endpoint ride-order-service. Matching-service tetap ada sebagai microservice, tetapi belum dipakai untuk auto-matching karena handler masih stub. Untuk production, matching-service dapat dikembangkan agar memilih driver secara otomatis berdasarkan data dari location-service.
```

---

### 8.5 Update Status Ride

Endpoint:

```text
PUT /api/v1/rides/{orderID}/picking-up
PUT /api/v1/rides/{orderID}/on-the-way
PUT /api/v1/rides/{orderID}/complete
```

Status flow:

```text
PENDING → ASSIGNED → PICKING_UP → ON_THE_WAY → COMPLETED
```

Narasi:

```text
Ride-order-service memiliki state machine untuk mengatur perubahan status perjalanan. Ini membuktikan bahwa service tidak hanya menerima request, tetapi juga memiliki business rule.
```

---

## 9. Demo 5 — Furab Pay Flow

### Tujuan

Membuktikan pembayaran dapat dibuat dan dicapture.

### Service yang Terlibat

```text
api-gateway
payment-service
wallet-service
settlement-service
```

---

### 9.1 Initiate Payment

Endpoint:

```text
POST /api/v1/payments/
```

Contoh body:

```json
{
  "order_id": "ORDER_ID",
  "user_id": "USER_ID",
  "amount": 20000,
  "method_id": "FURAB_PAY",
  "idempotency_key": "demo-payment-001"
}
```

Expected result:

```text
Payment dibuat dengan status pending atau authorized sesuai implementasi service.
```

---

### 9.2 Capture Payment

Endpoint:

```text
PUT /api/v1/payments/{paymentID}/capture
```

Expected result:

```text
Payment berubah menjadi captured.
```

Narasi:

```text
Payment-service mendukung two-phase payment, yaitu initiate dan capture. Setelah payment berhasil dicapture, sistem dapat melanjutkan ke settlement.
```

---

## 10. Demo 6 — Settlement Flow

### Tujuan

Membuktikan settlement-service dapat memproses pembagian dana.

### Endpoint

```text
POST /api/v1/settlements/process
```

Contoh body:

```json
{
  "payment_id": "PAYMENT_ID",
  "order_id": "ORDER_ID",
  "total_amount": 20000,
  "idempotency_key": "demo-settlement-001"
}
```

Expected result:

```text
Settlement dibuat.
Driver mendapat 80%.
Merchant mendapat 15%.
Platform fee 5%.
```

Contoh perhitungan:

```text
Total amount   = Rp20.000
Driver amount  = Rp16.000
Merchant amount = Rp3.000
Platform fee   = Rp1.000
```

Narasi:

```text
Settlement-service digunakan untuk menghitung pembagian dana setelah payment berhasil. Pada production, proses ini dapat dipicu otomatis setelah event payment.captured. Pada demo, settlement dapat dipanggil melalui endpoint process agar mudah diverifikasi.
```

---

## 11. Demo 7 — Wallet Flow

### Tujuan

Menunjukkan bahwa wallet-service dapat memproses hold, release, debit, credit, dan refund.

### Endpoint

```text
POST /api/v1/wallets/hold
POST /api/v1/wallets/release
POST /api/v1/wallets/debit
POST /api/v1/wallets/credit
POST /api/v1/wallets/refund
```

Narasi:

```text
Wallet-service mendukung transaksi balance dengan mekanisme idempotency dan locking per user. Dalam demo, wallet-service dapat digunakan sebagai pendukung settlement dan payment.
```

---

## 12. Demo 8 — FurabFood Flow Berdasarkan Kondisi Backend

### Tujuan

Menunjukkan bagian FurabFood yang sudah aman untuk didemokan.

### Service yang Terlibat

```text
merchant-service
menu-service
food-order-service
```

Status:

```text
merchant-service: fungsional
menu-service: fungsional
food-order-service: service layer lengkap, handler bisnis masih stub
```

---

### 12.1 Create Merchant

Endpoint:

```text
POST /api/v1/merchants/
```

Contoh body:

```json
{
  "name": "Seblak Mamah Zahwa",
  "address": "Bandung",
  "phone": "081234567891"
}
```

Expected result:

```text
Merchant berhasil dibuat.
```

---

### 12.2 Search Merchant

Endpoint:

```text
GET /api/v1/merchants/?q=seblak&limit=10&page=1
```

Expected result:

```text
Daftar merchant tampil.
```

---

### 12.3 Create Menu

Endpoint:

```text
POST /api/v1/menus/
```

Contoh body:

```json
{
  "merchant_id": "MERCHANT_ID",
  "name": "Seblak Original",
  "category": "Makanan",
  "price": 15000,
  "is_available": true
}
```

Expected result:

```text
Menu berhasil dibuat.
```

---

### 12.4 Search Menu

Endpoint:

```text
GET /api/v1/menus/?merchant_id=MERCHANT_ID&limit=10&page=1
```

Expected result:

```text
Menu berdasarkan merchant tampil.
```

---

### 12.5 Catatan Food Order

Narasi:

```text
FurabFood pada demo awal ditunjukkan melalui merchant-service dan menu-service karena keduanya sudah memiliki endpoint fungsional. Food-order-service sebenarnya sudah memiliki service layer lengkap, tetapi handler bisnis belum terhubung. Oleh karena itu, full food order flow akan menjadi prioritas perbaikan sebelum presentasi final.
```

Jika handler sudah diperbaiki, barulah demo ini ditambah:

```text
POST /api/v1/foodorders/
GET /api/v1/foodorders/{orderID}
PUT /api/v1/foodorders/{orderID}/confirm
PUT /api/v1/foodorders/{orderID}/complete
```

---

## 13. Demo 9 — Rating dan Review Optional

Service:

```text
rating-service
review-service
```

Narasi:

```text
Rating-service dan review-service sudah memiliki CRUD dan dapat ditampilkan sebagai fitur tambahan setelah order selesai. Namun fitur ini bukan core demo, sehingga hanya ditampilkan jika waktu presentasi cukup.
```

---

## 14. Demo 10 — Data Warehouse dan Dashboard

### Tujuan

Menunjukkan data operasional dapat digunakan untuk reporting.

Karena tidak ada `analytics-service` dan `etl-service`, maka dashboard tidak dijelaskan sebagai microservice backend.

Scope aman:

```text
PostgreSQL menyimpan data transaksi.
Data warehouse dibuat sebagai schema/reporting table.
Dashboard membaca data dari PostgreSQL atau query reporting.
```

Data yang paling aman digunakan:

```text
ride_orders
payments
payment_logs
payment_methods
```

Alasan:

```text
Migration untuk ride-order-service dan payment-service sudah tersedia.
```

Contoh metrik dashboard:

```text
Total ride order
Total completed ride
Total payment
Captured payment
Cancelled payment
Platform fee dari settlement
Payment method
Ride status distribution
```

Narasi:

```text
Dashboard digunakan untuk menampilkan hasil analitik sederhana dari data transaksi. Karena backend belum memiliki analytics-service atau etl-service, proses reporting dilakukan melalui query atau warehouse schema di PostgreSQL, bukan melalui microservice baru.
```

---

## 15. Demo 11 — Kafka dan RabbitMQ

### Tujuan

Menjelaskan event-driven design tanpa mengklaim broker aktif jika belum dijalankan.

Narasi:

```text
Backend Furab sudah memiliki shared event library untuk Kafka dan RabbitMQ. Ride-order-service dan food-order-service juga sudah dirancang untuk melakukan event publishing. Namun pada demo ini, Kafka dan RabbitMQ belum menjadi fokus utama karena prioritasnya adalah deployment, API Gateway, core flow, CI/CD, dan database.

Jika Kafka/RabbitMQ tidak dijalankan saat demo, maka kami tidak mengklaim bahwa event broker aktif. Kafka dan RabbitMQ dijelaskan sebagai bagian dari production design yang dapat diaktifkan saat environment sudah siap.
```

Jika Kafka/RabbitMQ berhasil dijalankan:

```text
Tampilkan event ride.created
Tampilkan event payment.captured
Tampilkan event settlement.completed
```

Jika belum:

```text
Tampilkan log event publishing atau jelaskan event topic yang sudah didefinisikan di shared library.
```

---

## 16. Demo 12 — OpenTelemetry Optional

### Tujuan

Menunjukkan observability pada service inti.

Service prioritas:

```text
api-gateway
ride-order-service
payment-service
settlement-service
wallet-service
```

Trace yang ditampilkan:

```text
api-gateway
→ ride-order-service
→ payment-service
→ settlement-service
→ wallet-service
```

Narasi:

```text
OpenTelemetry digunakan untuk distributed tracing agar request antar-service dapat dipantau. Pada demo, tracing difokuskan pada service inti terlebih dahulu, bukan semua 23 service.
```

Catatan:

```text
OpenTelemetry bersifat nilai tambah.
Jangan mengorbankan flow utama hanya untuk tracing.
```

---

## 17. Fallback Jika Frontend Belum Terintegrasi

Jika frontend belum siap, demo tetap dilakukan menggunakan Postman.

Urutan fallback:

```text
GET /health/all
POST /api/v1/drivers/
PUT /api/v1/drivers/{driverID}/location
POST /api/v1/rides/
PUT /api/v1/rides/{orderID}/assign
PUT /api/v1/rides/{orderID}/picking-up
PUT /api/v1/rides/{orderID}/on-the-way
PUT /api/v1/rides/{orderID}/complete
POST /api/v1/payments/
PUT /api/v1/payments/{paymentID}/capture
POST /api/v1/settlements/process
POST /api/v1/merchants/
POST /api/v1/menus/
GET /api/v1/menus/?merchant_id=MERCHANT_ID
```

Narasi:

```text
Frontend digunakan sebagai interface tambahan. Validasi utama microservice tetap dapat dibuktikan melalui API Gateway, Postman, Azure Container Apps, GitHub Actions, dan database.
```

---

## 18. Checklist Demo

### Backend

```text
[ ] API Gateway berjalan
[ ] /health/all tersedia
[ ] /version tersedia
[ ] Semua service punya /health
[ ] ride-order-service bisa create order
[ ] ride-order-service bisa assign driver
[ ] ride-order-service bisa update status
[ ] payment-service bisa initiate payment
[ ] payment-service bisa capture payment
[ ] settlement-service bisa process settlement
[ ] wallet-service bisa credit/debit/hold/release
[ ] merchant-service bisa CRUD/search
[ ] menu-service bisa CRUD/search
```

### Database

```text
[ ] PostgreSQL berjalan
[ ] Migration ride_orders sudah dijalankan
[ ] Migration payments sudah dijalankan
[ ] Seed driver tersedia
[ ] Seed user tersedia jika dibutuhkan
[ ] Seed merchant/menu tersedia jika dibutuhkan
[ ] Query dashboard/reporting tersedia
```

### Cloud

```text
[ ] Azure Container Apps tersedia
[ ] Service utama terdeploy
[ ] Environment variable service URL benar
[ ] Container logs bisa dibuka
```

### CI/CD

```text
[ ] GitHub Actions workflow tersedia
[ ] Test stage berhasil
[ ] Build stage berhasil
[ ] Deploy stage berhasil
[ ] Health check stage berhasil
```

### Observability

```text
[ ] OpenTelemetry terpasang di service inti jika sempat
[ ] Trace request bisa tampil
[ ] Error trace bisa diuji
```

---

## 19. Narasi Penutup Demo

```text
Berdasarkan demo yang ditampilkan, Furab berhasil menunjukkan konsep cloud microservice melalui 1 API Gateway dan 23 microservice existing. Semua service diverifikasi melalui health check, sementara flow bisnis utama difokuskan pada service yang paling matang, yaitu ride-order-service, payment-service, settlement-service, wallet-service, driver-service, location-service, merchant-service, dan menu-service.

Beberapa service seperti cart, matching, chat, email, emergency, dan audit-log masih ditampilkan sebagai health-only karena handler bisnisnya belum siap. Food-order-service sudah memiliki service layer lengkap, tetapi handler bisnisnya masih perlu dihubungkan agar full FurabFood flow dapat didemokan.

Kafka dan RabbitMQ tetap menjadi bagian dari production design, tetapi tidak diklaim aktif apabila belum dijalankan. Data warehouse dan dashboard menggunakan PostgreSQL/reporting schema karena tidak ada analytics-service atau etl-service di backend.
```

---

## 20. Kesimpulan Demo Flow

Demo final yang paling aman adalah:

```text
Health check 23 service
Ride order flow
Manual driver assign
Ride status update
Payment initiate and capture
Settlement process
Wallet support
Merchant/menu flow
Dashboard/reporting dari PostgreSQL
CI/CD GitHub Actions
Azure Container Apps
OpenTelemetry optional
```

Demo ini sesuai dengan backend yang sudah ada dan tidak menambahkan microservice yang tidak ada di codebase.
