# Demo Scope Furab Backend Microservice

## 1. Tujuan Dokumen

Dokumen ini menjelaskan batasan demo Furab berdasarkan kondisi backend yang sudah ada saat ini. Scope ini dibuat agar implementasi demo tidak keluar dari service yang benar-benar ada di codebase.

Furab memiliki tiga fitur utama:

1. Furab Ride
2. FurabFood
3. Furab Pay

Backend Furab saat ini terdiri dari:

```text
1 API Gateway
23 microservices
shared library
PostgreSQL integration
Kafka/RabbitMQ event abstraction
Dockerfile di setiap module
```

Demo tidak akan menambahkan service baru yang tidak ada di backend. Service seperti `analytics-service`, `etl-service`, `profile-service`, `transaction-service`, dan `refund-service` tidak digunakan karena memang tidak ada di codebase.

---

## 2. Prinsip Scope Demo

Scope demo menggunakan prinsip berikut:

```text
Jangan menambah service baru
Jangan mengubah nama microservice
Jangan menganggap service stub sebagai service full flow
Jangan memaksakan Kafka/RabbitMQ jika belum siap
Gunakan service yang paling matang untuk demo utama
Tampilkan service yang belum matang sebagai health-only atau planned extension
```

Dengan pendekatan ini, demo tetap jujur, realistis, dan sesuai dengan backend yang sudah dibuat.

---

## 3. Ringkasan Kondisi Backend

Berdasarkan audit backend, tingkat kematangan service dapat dikelompokkan sebagai berikut.

| Level                             | Service                                                                                                                                                                                                                  | Keterangan                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Full flow                         | `ride-order-service`, `payment-service`                                                                                                                                                                                  | Handler, service, repository, migration, dan event sudah paling lengkap |
| Fungsional                        | `auth-service`, `user-service`, `driver-service`, `wallet-service`, `settlement-service`, `merchant-service`, `menu-service`, `location-service`, `pricing-service`, `promo-service`, `rating-service`, `review-service` | Handler dan service tersedia, tetapi sebagian belum punya migration     |
| Service lengkap tapi handler stub | `food-order-service`                                                                                                                                                                                                     | Service layer lengkap, tetapi endpoint bisnis belum terhubung           |
| Health-only / stub                | `cart-service`, `matching-service`, `notification-service`, `otp-service`, `chat-service`, `email-service`, `emergency-service`, `audit-log-service`                                                                     | Struktur ada, tetapi belum siap untuk demo bisnis penuh                 |

---

## 4. Scope Demo Utama

Demo utama difokuskan pada alur yang paling realistis dengan kondisi backend saat ini.

### 4.1 Demo Wajib

Demo wajib terdiri dari:

```text
API Gateway
Ride Order
Payment
Settlement
Wallet
Driver
Location
Merchant
Menu
Health Check Service
CI/CD
Azure Deployment
OpenTelemetry optional
```

Alur yang diprioritaskan:

```text
Furab Ride
→ create ride order
→ assign driver secara manual melalui endpoint ride-order
→ update status ride
→ initiate payment
→ capture payment
→ process settlement
```

Alur ini paling aman karena `ride-order-service` dan `payment-service` adalah service yang paling matang.

---

### 4.2 Demo FurabFood

FurabFood tetap ditampilkan, tetapi dengan batasan yang jelas.

Yang bisa didemokan saat ini:

```text
merchant-service
menu-service
```

Alur yang bisa ditampilkan:

```text
Create merchant
Search merchant
Create menu
Search menu by merchant_id
```

Namun, full food order flow belum aman untuk demo sampai handler `food-order-service` dihubungkan ke service layer.

Status saat ini:

```text
food-order-service
service layer: lengkap
repository: ada
model: ada
handler bisnis: belum terhubung
endpoint saat ini: health-only
```

Maka pada demo, FurabFood dapat dijelaskan seperti ini:

```text
Untuk FurabFood, merchant-service dan menu-service sudah dapat digunakan untuk menampilkan data restoran dan menu.
Food-order-service sudah memiliki service layer dan repository, tetapi handler bisnis masih perlu dihubungkan.
Oleh karena itu, pada demo awal, FurabFood difokuskan pada merchant dan menu, sementara food order full flow menjadi prioritas perbaikan sebelum presentasi final.
```

---

### 4.3 Demo Furab Pay

Furab Pay dapat didemokan melalui service berikut:

```text
payment-service
wallet-service
settlement-service
```

Alur demo:

```text
Initiate payment
Capture payment
Process settlement
Credit wallet driver/merchant melalui settlement-service
```

Catatan:

```text
payment-service sudah mendefinisikan client interface ke pricing, promo, wallet, dan settlement.
settlement-service sudah memiliki logic pembagian fee.
wallet-service sudah memiliki endpoint hold, release, debit, credit, dan refund.
```

---

## 5. Komponen yang Tidak Masuk Demo Utama

Komponen berikut tidak menjadi bagian utama demo bisnis karena masih stub, health-only, atau belum menjadi jalur utama:

| Service                | Status Demo                    | Keterangan                                 |
| ---------------------- | ------------------------------ | ------------------------------------------ |
| `cart-service`         | Health-only                    | Handler bisnis belum aktif                 |
| `matching-service`     | Health-only                    | Belum digunakan untuk auto-matching driver |
| `notification-service` | Health-only / sederhana        | Tidak perlu notifikasi asli                |
| `otp-service`          | Opsional                       | Auth-service sudah punya OTP route         |
| `chat-service`         | Health-only                    | Tidak masuk core flow                      |
| `email-service`        | Health-only                    | Tidak perlu email asli                     |
| `emergency-service`    | Health-only                    | Tidak masuk core flow                      |
| `audit-log-service`    | Health-only / perlu verifikasi | Tidak masuk core flow                      |

Service ini tetap boleh dideploy agar terlihat sebagai bagian dari 23 microservice, tetapi tidak perlu dipaksa masuk flow demo.

---

## 6. Service yang Tidak Boleh Dimasukkan

Service berikut tidak boleh dimasukkan ke dokumen implementasi karena tidak ada di backend:

```text
analytics-service
etl-service
profile-service
transaction-service
refund-service
```

Jika membutuhkan dashboard atau data warehouse, jangan disebut sebagai `analytics-service` atau `etl-service`. Gunakan istilah:

```text
Furab Dashboard
SQL data warehouse
reporting query
warehouse schema
dashboard frontend
```

Bukan microservice baru.

---

## 7. Scope Data Warehouse dan Dashboard

Karena tidak ada `analytics-service` atau `etl-service`, data warehouse tidak dijelaskan sebagai microservice.

Scope data warehouse yang aman:

```text
Data warehouse dibuat sebagai schema atau tabel reporting di PostgreSQL.
Dashboard membaca hasil query/reporting dari PostgreSQL atau API sederhana yang sudah tersedia di luar 23 microservice.
```

Data utama yang paling aman digunakan:

```text
ride_orders
payments
payment_logs
payment_methods
```

Alasannya:

```text
ride-order-service memiliki migration ride_orders.
payment-service memiliki migration payments, payment_logs, payment_methods.
```

Jika ingin menampilkan merchant/menu/settlement/wallet di dashboard, perlu memastikan dulu tabel dan seed datanya tersedia.

---

## 8. Scope Kafka dan RabbitMQ

Kafka dan RabbitMQ sudah ada sebagai rancangan event bus di shared library.

Namun untuk demo, Kafka/RabbitMQ tidak wajib dijalankan jika resource dan integrasi belum siap.

Narasi yang digunakan:

```text
Backend Furab sudah memiliki abstraction untuk Kafka dan RabbitMQ melalui shared/event.
Pada demo, event bus belum menjadi fokus utama karena prioritas demo adalah membuktikan deployment microservice, API Gateway, CI/CD, database, dan core flow Ride-Pay-Settlement.
Kafka/RabbitMQ tetap masuk production design dan dapat diaktifkan ketika environment sudah siap.
```

Jika tidak dijalankan, jangan menampilkan klaim bahwa Kafka/RabbitMQ aktif.

---

## 9. Scope OpenTelemetry

OpenTelemetry boleh digunakan sebagai nilai tambah, tetapi bukan pengganti flow utama.

Prioritas OpenTelemetry:

```text
api-gateway
ride-order-service
payment-service
settlement-service
wallet-service
```

Tujuan:

```text
Melihat request dari API Gateway ke service utama.
Melihat durasi proses request.
Melihat error jika payment atau settlement gagal.
```

OpenTelemetry tidak wajib dipasang ke semua 23 service di awal. Pasang dulu ke service yang masuk demo utama.

---

## 10. Scope Azure Deployment

Deployment Azure menggunakan:

```text
Azure Container Apps
GitHub Actions
GitHub Container Registry
PostgreSQL
```

Target deployment:

```text
1 API Gateway
23 service existing
PostgreSQL database
Furab Dashboard jika sudah tersedia
```

Namun secara demo bisnis, service yang digunakan aktif adalah:

```text
api-gateway
auth-service
user-service
driver-service
location-service
ride-order-service
payment-service
wallet-service
settlement-service
merchant-service
menu-service
```

Service lain boleh dideploy untuk health check.

---

## 11. Pembagian Deployment 5 Akun Azure

Pembagian berdasarkan service yang benar-benar ada:

### Akun 1 — Core

```text
api-gateway
auth-service
user-service
otp-service
```

### Akun 2 — Furab Ride

```text
driver-service
location-service
ride-order-service
matching-service
pricing-service
emergency-service
```

### Akun 3 — FurabFood

```text
merchant-service
menu-service
cart-service
food-order-service
promo-service
```

### Akun 4 — Furab Pay

```text
payment-service
wallet-service
settlement-service
```

### Akun 5 — Supporting dan Experience

```text
notification-service
email-service
chat-service
rating-service
review-service
audit-log-service
furab-dashboard
```

Catatan:

```text
furab-dashboard bukan bagian dari 23 backend microservice.
Dashboard digunakan sebagai interface visual untuk presentasi dan data warehouse/reporting.
```

---

## 12. Gap yang Harus Diperbaiki Sebelum Demo

Gap utama:

| Gap                                     | Prioritas                                    | Penjelasan                                                                      |
| --------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------- |
| API Gateway belum punya `/health/all`   | Tinggi                                       | Perlu untuk menunjukkan status semua service                                    |
| API Gateway belum punya `/version`      | Sedang                                       | Berguna untuk demo CI/CD                                                        |
| `food-order-service` handler masih stub | Tinggi jika FurabFood full flow ingin didemo | Service layer ada, tetapi handler bisnis belum expose route                     |
| Health endpoint belum seragam           | Tinggi                                       | Dockerfile menggunakan `/health`, sebagian service memakai `/api/v1/.../health` |
| Banyak service belum punya migration    | Sedang                                       | Minimal pastikan service demo punya tabel                                       |
| Matching-service masih health-only      | Sedang                                       | Untuk demo driver matching, gunakan manual assign di ride-order                 |
| Tidak ada analytics/etl service         | Aman                                         | Jangan disebut sebagai service, gunakan dashboard/query PostgreSQL              |

---

## 13. Kriteria Demo Berhasil

Demo dianggap berhasil jika:

```text
API Gateway bisa menerima request
Service utama bisa diakses melalui API Gateway
/health/all menampilkan status 23 service
Ride order dapat dibuat
Driver dapat di-assign ke ride order
Status ride dapat berubah
Payment dapat dibuat dan dicapture
Settlement dapat diproses
Wallet dapat menerima proses credit/debit/hold/release jika digunakan
Merchant dan menu dapat ditampilkan
Dashboard/reporting dapat menampilkan data dari PostgreSQL
GitHub Actions menunjukkan pipeline berjalan
Azure Container Apps menunjukkan service terdeploy
OpenTelemetry menampilkan trace minimal untuk service inti
```

---

## 14. Narasi Presentasi

Narasi utama:

```text
Furab dirancang sebagai super-app dengan 23 microservice yang benar-benar ada di backend. Pada demo ini, semua service ditargetkan dapat dijalankan dan diverifikasi melalui health check.

Untuk flow bisnis utama, demo difokuskan pada service yang paling matang, yaitu ride-order-service, payment-service, settlement-service, wallet-service, driver-service, location-service, merchant-service, dan menu-service.

Beberapa service seperti cart, matching, chat, email, emergency, dan audit-log masih ditampilkan sebagai health-only karena handler bisnisnya belum siap. Food-order-service memiliki service layer lengkap, tetapi handler bisnisnya belum terhubung sehingga menjadi prioritas perbaikan jika ingin demo full FurabFood.

Kafka dan RabbitMQ tetap ada dalam production design melalui shared event library, tetapi tidak menjadi fokus demo apabila environment belum siap. Untuk data warehouse, karena tidak ada analytics-service atau etl-service, dashboard membaca data dari PostgreSQL/reporting schema, bukan dari microservice baru.
```

---

## 15. Kesimpulan

Scope demo Furab dibuat berdasarkan backend yang benar-benar ada.

Fokus utama:

```text
Tidak menambah service palsu
Tidak memaksakan service stub sebagai full flow
Menampilkan 23 service existing melalui health check
Mendemokan flow Ride-Pay-Settlement yang paling matang
Menampilkan Merchant/Menu untuk FurabFood
Memperbaiki food-order handler jika ingin full Food flow
Menggunakan PostgreSQL untuk database dan reporting
Menggunakan GitHub Actions untuk CI/CD
Menggunakan Azure Container Apps untuk deployment
Menggunakan OpenTelemetry sebagai nilai tambah observability
```
