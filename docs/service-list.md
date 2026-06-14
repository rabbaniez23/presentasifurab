# Service List Furab Backend Microservice

## 1. Tujuan Dokumen

Dokumen ini berisi daftar service Furab yang benar-benar ada di backend berdasarkan audit. Dokumen ini digunakan agar implementasi, deployment, dan demo tidak memasukkan service yang tidak ada di codebase.

Backend Furab terdiri dari:

```text
1 API Gateway
23 microservices
shared library
```

---

## 2. Service yang Ada di Backend

Daftar service existing:

```text
auth-service
user-service
driver-service
ride-order-service
food-order-service
payment-service
wallet-service
settlement-service
merchant-service
menu-service
cart-service
matching-service
pricing-service
location-service
promo-service
notification-service
otp-service
rating-service
review-service
chat-service
email-service
emergency-service
audit-log-service
```

Service yang tidak ada:

```text
analytics-service
etl-service
profile-service
transaction-service
refund-service
```

---

## 3. API Gateway

| Komponen         | Detail                                           |
| ---------------- | ------------------------------------------------ |
| Path             | `gateway/api-gateway/`                           |
| Fungsi           | Reverse proxy                                    |
| Mekanisme        | Request diteruskan berdasarkan `serviceRegistry` |
| Service registry | Diisi dari environment variable                  |
| Route utama      | `/{service}/*`                                   |
| Gap              | Belum ada `/health/all`                          |
| Gap              | Belum ada `/version`                             |

Target perbaikan API Gateway:

```text
Tambahkan GET /health
Tambahkan GET /version
Tambahkan GET /health/all
Pastikan route proxy sesuai nama service yang ada
```

---

## 4. Daftar Service dan Status

| No | Service                | Route Prefix            | Status Backend                      | Status Demo                 |
| -: | ---------------------- | ----------------------- | ----------------------------------- | --------------------------- |
|  1 | `auth-service`         | `/api/v1/auth`          | Fungsional                          | Demo functional             |
|  2 | `user-service`         | `/api/v1/users`         | Fungsional                          | Demo functional             |
|  3 | `driver-service`       | `/api/v1/drivers`       | Fungsional                          | Demo functional             |
|  4 | `ride-order-service`   | `/api/v1/rides`         | Full flow                           | Core demo                   |
|  5 | `food-order-service`   | `/api/v1/foodorders`    | Service layer lengkap, handler stub | Perlu fix sebelum full demo |
|  6 | `payment-service`      | `/api/v1/payments`      | Full flow                           | Core demo                   |
|  7 | `wallet-service`       | `/api/v1/wallets`       | Fungsional                          | Demo functional             |
|  8 | `settlement-service`   | `/api/v1/settlements`   | Fungsional                          | Core demo                   |
|  9 | `merchant-service`     | `/api/v1/merchants`     | Fungsional CRUD                     | Demo functional             |
| 10 | `menu-service`         | `/api/v1/menus`         | Fungsional CRUD                     | Demo functional             |
| 11 | `cart-service`         | `/api/v1/carts`         | Handler stub                        | Health-only                 |
| 12 | `matching-service`     | `/api/v1/matchs`        | Handler stub                        | Health-only                 |
| 13 | `pricing-service`      | `/api/v1/prices`        | Partial                             | Demo optional               |
| 14 | `location-service`     | `/api/v1/locations`     | Fungsional                          | Demo functional             |
| 15 | `promo-service`        | `/api/v1/promos`        | Partial                             | Demo optional               |
| 16 | `notification-service` | `/api/v1/notifications` | Stub/perlu verifikasi               | Health-only                 |
| 17 | `otp-service`          | `/api/v1/otps`          | Perlu verifikasi                    | Optional                    |
| 18 | `rating-service`       | `/api/v1/ratings`       | Full CRUD                           | Demo optional               |
| 19 | `review-service`       | `/api/v1/reviews`       | Full CRUD                           | Demo optional               |
| 20 | `chat-service`         | `/api/v1/chats`         | Handler stub                        | Health-only                 |
| 21 | `email-service`        | `/api/v1/emails`        | Handler stub                        | Health-only                 |
| 22 | `emergency-service`    | `/api/v1/emergencys`    | Handler stub                        | Health-only                 |
| 23 | `audit-log-service`    | Perlu verifikasi        | Perlu verifikasi                    | Health-only/perlu cek       |

---

## 5. Kategori Service untuk Demo

### 5.1 Core Demo Service

Service yang masuk flow utama demo:

```text
api-gateway
ride-order-service
payment-service
settlement-service
wallet-service
driver-service
location-service
merchant-service
menu-service
```

Alasan:

```text
Service tersebut paling relevan untuk menunjukkan Furab Ride, FurabFood, dan Furab Pay.
```

---

### 5.2 Service Functional Pendukung

Service yang bisa digunakan jika waktu cukup:

```text
auth-service
user-service
pricing-service
promo-service
rating-service
review-service
```

Penggunaan:

```text
auth-service dan user-service untuk login/user data
pricing-service untuk estimasi harga jika sudah siap
promo-service untuk validasi promo jika dibutuhkan
rating-service dan review-service untuk fitur after-order
```

---

### 5.3 Service yang Perlu Fix Sebelum Full Demo

Service:

```text
food-order-service
```

Kondisi:

```text
Service layer lengkap
Repository ada
Model ada
Handler bisnis belum terhubung
Endpoint bisnis belum siap
```

Target fix:

```text
Tambahkan endpoint CreateOrder
Tambahkan endpoint GetOrder
Tambahkan endpoint MerchantConfirm
Tambahkan endpoint StartPreparing
Tambahkan endpoint MarkReady
Tambahkan endpoint AssignDriver
Tambahkan endpoint PickedUp
Tambahkan endpoint CompleteOrder
Tambahkan endpoint CancelOrder
```

Jika fix belum selesai, FurabFood cukup didemokan melalui:

```text
merchant-service
menu-service
```

---

### 5.4 Health-only Service

Service yang cukup ditampilkan melalui health check:

```text
cart-service
matching-service
notification-service
otp-service
chat-service
email-service
emergency-service
audit-log-service
```

Tujuan:

```text
Menunjukkan bahwa service ada dan bisa dijalankan, tetapi tidak dipaksa masuk flow bisnis utama.
```

---

## 6. Detail Endpoint Service Utama

### 6.1 auth-service

Route prefix:

```text
/api/v1/auth
```

Endpoint:

```text
POST /api/v1/auth/register
POST /api/v1/auth/otp/request
POST /api/v1/auth/otp/verify
POST /api/v1/auth/token/validate
```

Catatan:

```text
HealthCheck function ada, tetapi belum diregister di routes.
```

---

### 6.2 user-service

Route prefix:

```text
/api/v1/users
```

Endpoint:

```text
POST /api/v1/users/
GET /api/v1/users/{userID}
PUT /api/v1/users/{userID}
PUT /api/v1/users/{userID}/deactivate
```

---

### 6.3 driver-service

Route prefix:

```text
/api/v1/drivers
```

Endpoint:

```text
POST /api/v1/drivers/
GET /api/v1/drivers/{driverID}
PUT /api/v1/drivers/{driverID}
PUT /api/v1/drivers/{driverID}/status
PUT /api/v1/drivers/{driverID}/location
```

---

### 6.4 ride-order-service

Route prefix:

```text
/api/v1/rides
```

Endpoint:

```text
POST /api/v1/rides/
GET /api/v1/rides/{orderID}
PUT /api/v1/rides/{orderID}/assign
PUT /api/v1/rides/{orderID}/picking-up
PUT /api/v1/rides/{orderID}/on-the-way
PUT /api/v1/rides/{orderID}/complete
PUT /api/v1/rides/{orderID}/cancel
PUT /api/v1/rides/{orderID}/driver-cancel
GET /api/v1/rides/user/{userID}
```

Status flow:

```text
PENDING → ASSIGNED → PICKING_UP → ON_THE_WAY → COMPLETED
PENDING/ASSIGNED/PICKING_UP → CANCELLED
```

Catatan penting:

```text
Fare calculation sudah ada langsung di ride-order-service.
Jadi untuk demo, tidak wajib memakai pricing-service.
```

---

### 6.5 food-order-service

Route prefix:

```text
/api/v1/foodorders
```

Endpoint saat ini:

```text
GET /api/v1/foodorders/health
```

Status:

```text
Handler bisnis masih stub.
Service layer lengkap, tetapi belum expose endpoint bisnis.
```

Target endpoint jika ingin full FurabFood demo:

```text
POST /api/v1/foodorders/
GET /api/v1/foodorders/{orderID}
PUT /api/v1/foodorders/{orderID}/confirm
PUT /api/v1/foodorders/{orderID}/preparing
PUT /api/v1/foodorders/{orderID}/ready
PUT /api/v1/foodorders/{orderID}/assign
PUT /api/v1/foodorders/{orderID}/picked-up
PUT /api/v1/foodorders/{orderID}/complete
PUT /api/v1/foodorders/{orderID}/cancel
GET /api/v1/foodorders/user/{userID}
```

---

### 6.6 payment-service

Route prefix:

```text
/api/v1/payments
```

Endpoint:

```text
GET /api/v1/payments/health
POST /api/v1/payments/
GET /api/v1/payments/{paymentID}
PUT /api/v1/payments/{paymentID}/capture
PUT /api/v1/payments/{paymentID}/cancel
PUT /api/v1/payments/{paymentID}/refund
```

Status flow:

```text
pending → authorized → captured → refunded
pending/authorized → cancelled/failed
```

Catatan:

```text
payment-service sudah mendukung idempotency key.
payment-service sudah mendefinisikan interface ke pricing, promo, wallet, dan settlement.
```

---

### 6.7 wallet-service

Route prefix:

```text
/api/v1/wallets
```

Endpoint:

```text
GET /api/v1/wallets/health
POST /api/v1/wallets/hold
POST /api/v1/wallets/release
POST /api/v1/wallets/debit
POST /api/v1/wallets/credit
POST /api/v1/wallets/refund
```

---

### 6.8 settlement-service

Route prefix:

```text
/api/v1/settlements
```

Endpoint:

```text
GET /api/v1/settlements/health
POST /api/v1/settlements/process
```

Fee split:

```text
Driver: 80%
Merchant: 15%
Platform: 5%
```

Catatan:

```text
Settlement-service melakukan credit ke wallet driver dan merchant melalui WalletClient.
```

---

### 6.9 merchant-service

Route prefix:

```text
/api/v1/merchants
```

Endpoint:

```text
POST /api/v1/merchants/
GET /api/v1/merchants/{id}
PUT /api/v1/merchants/{id}
DELETE /api/v1/merchants/{id}
GET /api/v1/merchants/
```

---

### 6.10 menu-service

Route prefix:

```text
/api/v1/menus
```

Endpoint:

```text
POST /api/v1/menus/
GET /api/v1/menus/{id}
PUT /api/v1/menus/{id}
DELETE /api/v1/menus/{id}
GET /api/v1/menus/
```

Search query:

```text
merchant_id
q
category
limit
page
```

---

### 6.11 location-service

Route prefix:

```text
/api/v1/locations
```

Endpoint:

```text
GET /api/v1/locations/health
POST /api/v1/locations/update
POST /api/v1/locations/status
GET /api/v1/locations/search
GET /api/v1/locations/track/{driver_id}
```

Catatan:

```text
location-service dapat digunakan untuk demo koordinat driver secara simulasi.
```

---

### 6.12 pricing-service

Route prefix:

```text
/api/v1/prices
```

Endpoint:

```text
GET /api/v1/prices/health
GET /api/v1/prices/{orderID}
```

Catatan:

```text
Untuk demo Ride, pricing-service tidak wajib karena ride-order-service sudah menghitung fare sendiri.
```

---

### 6.13 promo-service

Route prefix:

```text
/api/v1/promos
```

Endpoint:

```text
GET /api/v1/promos/health
POST /api/v1/promos/validate
```

---

### 6.14 rating-service dan review-service

Service ini punya CRUD dan dapat digunakan sebagai demo tambahan jika flow utama sudah aman.

Rating prefix:

```text
/api/v1/ratings
```

Review prefix:

```text
/api/v1/reviews
```

---

## 7. SQL Migration

Migration yang sudah ada:

| Service              | File                         | Tabel                                         |
| -------------------- | ---------------------------- | --------------------------------------------- |
| `ride-order-service` | `001_create_ride_orders.sql` | `ride_orders`                                 |
| `payment-service`    | `001_create_payments.sql`    | `payments`, `payment_logs`, `payment_methods` |

Catatan:

```text
21 service lainnya belum punya migration SQL.
Untuk demo, prioritaskan tabel yang sudah ada atau buat seed/migration minimal untuk service yang masuk demo.
```

---

## 8. Docker dan Health Check

Semua 24 module memiliki Dockerfile:

```text
1 API Gateway
23 microservices
```

Namun perlu diperhatikan:

```text
Dockerfile healthcheck menggunakan http://localhost:8080/health
Sebagian service health endpoint berada di /api/v1/{service}/health
```

Target perbaikan:

```text
Standarisasi semua service agar punya GET /health
atau ubah Dockerfile healthcheck sesuai endpoint tiap service.
```

Rekomendasi paling mudah:

```text
Tambahkan GET /health di root setiap service.
Jangan hapus endpoint health lama.
```

---

## 9. Rekomendasi Prioritas Implementasi

### Prioritas 1 — Wajib agar demo jalan

```text
api-gateway
ride-order-service
payment-service
settlement-service
wallet-service
driver-service
location-service
merchant-service
menu-service
```

### Prioritas 2 — Perbaikan penting

```text
Tambahkan /health/all di API Gateway
Tambahkan /version di API Gateway
Standarisasi /health semua service
Hubungkan handler food-order-service ke service layer
```

### Prioritas 3 — Tambahan jika waktu cukup

```text
auth-service
user-service
pricing-service
promo-service
rating-service
review-service
OpenTelemetry
dashboard/reporting
```

### Prioritas 4 — Jangan dipaksa full flow

```text
cart-service
matching-service
notification-service
otp-service
chat-service
email-service
emergency-service
audit-log-service
```

---

## 10. Kesimpulan

Service list ini menjadi acuan agar implementasi Furab tidak ngarang service baru.

Inti implementasi:

```text
Gunakan 23 service existing
Jangan masukkan analytics-service, etl-service, profile-service, transaction-service, refund-service
Fokus demo pada Ride, Payment, Settlement, Wallet, Merchant/Menu
Food-order full demo hanya jika handler sudah diperbaiki
Service stub cukup health-only
```
