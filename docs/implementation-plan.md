# Implementation Plan Final — Furab Demo Backend

> **Repo:** `presentasifurab` (GitHub)
> **Referensi:** `docs/demo-flow.md`, `docs/demo-scope.md`, `docs/service-list.md`
> **Tanggal:** Juni 2026

---

## Keputusan Arsitektur

| Komponen | Keputusan |
|---|---|
| PostgreSQL | 1 instance (lokal: docker-compose, Azure: Akun 1) |
| Redis | 1 instance untuk location-service (lokal + Azure Akun 1) |
| OpenTelemetry | Scope terakhir, opsional |
| Service stub | cart, matching, chat, email, emergency, audit-log → health-only, tidak connect DB |
| Route gateway | Ikuti docs — fix mismatch di router.go |
| Azure | 5 akun student ~$50/akun, total efektif ~$250 |

### Pembagian 5 Akun Azure

| Akun | Service |
|---|---|
| Akun 1 (Core + DB) | PostgreSQL, Redis, api-gateway, auth-service, user-service, otp-service |
| Akun 2 (Ride) | driver-service, location-service, ride-order-service, matching-service, pricing-service, emergency-service |
| Akun 3 (Food) | merchant-service, menu-service, cart-service, food-order-service, promo-service |
| Akun 4 (Pay) | payment-service, wallet-service, settlement-service |
| Akun 5 (Support) | notification-service, email-service, chat-service, rating-service, review-service, audit-log-service, furab-dashboard |

---

## Urutan Pengerjaan

```
Scope 1 → Scope 2 → Scope 3 → Scope 4 → Scope 5
                                              ↓
                              Scope 6 ← Scope 7 → Scope 8 → Scope 9 → Scope 10
```

---

## Scope 1 — Standarisasi Root `/health` di 14 Service

**Objective:** Semua 23 service punya `GET /health` di root path agar Dockerfile healthcheck dan `/health/all` bekerja.

**Yang sudah punya `/health` di root — TIDAK DIUBAH (9 service):**
`ride-order-service`, `auth-service`, `user-service`, `driver-service`, `otp-service`, `merchant-service`, `menu-service`, `rating-service`, `review-service`

**File yang diubah (14 file):**

| # | Service | File |
|---|---|---|
| 1 | food-order-service | `services/food-order-service/cmd/main.go` |
| 2 | payment-service | `services/payment-service/cmd/main.go` |
| 3 | wallet-service | `services/wallet-service/cmd/main.go` |
| 4 | settlement-service | `services/settlement-service/cmd/main.go` |
| 5 | location-service | `services/location-service/cmd/main.go` |
| 6 | pricing-service | `services/pricing-service/cmd/main.go` |
| 7 | promo-service | `services/promo-service/cmd/main.go` |
| 8 | cart-service | `services/cart-service/cmd/main.go` |
| 9 | matching-service | `services/matching-service/cmd/main.go` |
| 10 | notification-service | `services/notification-service/cmd/main.go` |
| 11 | chat-service | `services/chat-service/cmd/main.go` |
| 12 | email-service | `services/email-service/cmd/main.go` |
| 13 | emergency-service | `services/emergency-service/cmd/main.go` |
| 14 | audit-log-service | `services/audit-log-service/cmd/main.go` |

**Pola perubahan** (tambah sebelum `h.RegisterRoutes(r)`):

```go
r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
    utils.SuccessResponse(w, http.StatusOK, map[string]string{
        "status": "healthy", "service": "{nama-service}",
    })
})
```

**Test:** `curl http://localhost:{port}/health` → `{"status":"healthy"}` di semua 14 service.

---

## Scope 2 — API Gateway: Fix Route Mismatch + `/health/all` + `/version`

**File:** `gateway/api-gateway/internal/router/router.go`

### Perubahan 1 — Fix 7 route mismatch (bug kritis)

| Route lama (salah) | Route baru (benar) |
|---|---|
| `/api/v1/foods/*` | `/api/v1/foodorders/*` |
| `/api/v1/wallet/*` | `/api/v1/wallets/*` |
| `/api/v1/cart/*` | `/api/v1/carts/*` |
| `/api/v1/matching/*` | `/api/v1/matchs/*` |
| `/api/v1/chat/*` | `/api/v1/chats/*` |
| `/api/v1/pricing/*` | `/api/v1/prices/*` |
| `/api/v1/emergency/*` | `/api/v1/emergencys/*` |

### Perubahan 2 — Tambah `GET /version`

```json
{"service": "api-gateway", "version": "1.0.0", "environment": "demo"}
```

### Perubahan 3 — Tambah `GET /health/all`

- Loop semua 23 service di `serviceRegistry`
- HTTP GET paralel via goroutine + `sync.WaitGroup`
- Timeout per-service: 3 detik
- Status: `"UP"` / `"DOWN"` / `"TIMEOUT"`

**Test:** `curl localhost:8080/health/all` → JSON 23 key. `curl localhost:8080/version` → JSON version.

---

## Scope 3 — Wire food-order Handler ke Service Layer

**Objective:** `food-order-service` expose semua endpoint bisnis. Service layer sudah 100% lengkap.

### File 1: `services/food-order-service/internal/handler/foodorder_handler.go`

Endpoint yang didaftarkan:

| Method | Path | Service Method |
|---|---|---|
| POST | `/api/v1/foodorders/` | `CreateOrder` |
| GET | `/api/v1/foodorders/{orderID}` | `GetOrder` |
| PUT | `/api/v1/foodorders/{orderID}/confirm` | `MerchantConfirm` |
| PUT | `/api/v1/foodorders/{orderID}/preparing` | `StartPreparing` |
| PUT | `/api/v1/foodorders/{orderID}/ready` | `MarkReady` |
| PUT | `/api/v1/foodorders/{orderID}/assign` | `AssignDriver` |
| PUT | `/api/v1/foodorders/{orderID}/picked-up` | `PickedUp` |
| PUT | `/api/v1/foodorders/{orderID}/complete` | `CompleteOrder` |
| PUT | `/api/v1/foodorders/{orderID}/cancel` | `CancelOrder` |
| GET | `/api/v1/foodorders/user/{userID}` | `GetUserOrders` |

Error mapping:
- `ErrOrderNotFound` → 404
- `ErrInvalidRequest` → 400
- `ErrInvalidTransition` → 422
- `ErrDriverAlreadyAssigned` → 409
- default → 500

### File 2: `services/food-order-service/cmd/main.go`

Ikuti pola `ride-order-service/cmd/main.go`:
1. Load config → Connect PostgreSQL → Init Kafka publisher
2. Wire: `repo` → `service` → `handler`
3. Tambah `r.Get("/health", ...)` di root
4. Graceful shutdown

**Test:** `POST /api/v1/foodorders/` → status `PENDING`. Sequence confirm → preparing → ready → complete semua berhasil.

---

## Scope 4 — SQL Migrations

### 4a — Fix migration ride-order-service

**File:** `services/ride-order-service/migrations/001_create_ride_orders.sql`

Bug: constraint status menggunakan `STARTED` tapi kode menggunakan `PICKING_UP` / `ON_THE_WAY`.

Fix constraint + tambah kolom yang ada di model tapi belum di tabel (`payment_status`, `cancelled_by`, `cancel_reason`).

### 4b — Migration baru (8 file)

| Service | File | Tabel Utama |
|---|---|---|
| wallet-service | `migrations/001_create_wallets.sql` | `wallets`, `wallet_transactions` |
| settlement-service | `migrations/001_create_settlements.sql` | `settlements` |
| food-order-service | `migrations/001_create_food_orders.sql` | `food_orders` |
| driver-service | `migrations/001_create_drivers.sql` | `drivers`, `driver_locations` |
| user-service | `migrations/001_create_users.sql` | `users` |
| merchant-service | `migrations/001_create_merchants.sql` | `merchants` |
| menu-service | `migrations/001_create_menus.sql` | `menus` |
| auth-service | `migrations/001_create_auth.sql` | `sessions` |

> **Catatan:** `location-service` pakai Redis → tidak butuh SQL migration.

**Test:** Jalankan setiap migration → tidak ada error. Service bisa insert dan query data.

---

## Scope 5 — Docker Compose Lokal + Seed Data

**Objective:** `docker-compose up -d` menjalankan seluruh backend.

### File yang dibuat

| File | Keterangan |
|---|---|
| `furab-backend/docker-compose.yml` | PostgreSQL + Redis + api-gateway + 23 service |
| `furab-backend/scripts/init-db.sql` | Buat 15 database + jalankan semua migration DDL |
| `furab-backend/scripts/seed-demo.sql` | Insert seed data untuk demo |

### Seed data yang tersedia setelah setup

- 1 user demo (`user-demo-001`)
- 1 driver demo (`driver-demo-001`, motorcycle, status: available)
- 2 wallet (user: Rp 500.000, driver: Rp 0)
- 1 merchant "Seblak Mamah Zahwa" (Bandung)
- 2 menu: Seblak Original Rp 15.000 + Seblak Komplit Rp 20.000
- 1 payment method "FURAB_PAY"

**Test:**
```bash
cd furab-backend
docker-compose up -d
curl localhost:8080/health/all   # semua UP
curl localhost:8080/version
```

---

## Scope 6 — Reporting Endpoint + Koneksi Dashboard

**Objective:** Dashboard tampilkan data real dari PostgreSQL.

### Backend

**`GET /api/v1/rides/summary`** (ride-order-service):
```json
{"total_orders": 120, "completed": 95, "cancelled": 10, "pending": 15, "assigned": 0}
```

**`GET /api/v1/payments/summary`** (payment-service):
```json
{"total_payments": 95, "captured": 80, "cancelled": 10, "total_revenue": 1900000.0}
```

### Dashboard (furab-dashboard)

- `.env.local`: `GATEWAY_URL=http://localhost:8080`
- `src/app/page.tsx`: ubah ke async Server Component, fetch 2 summary endpoint
- Fallback graceful jika backend down: tampilkan `"--"`

### `furab-backend/scripts/reporting-queries.sql`

SQL queries untuk Demo 10:
- Total ride by status
- Daily ride trend (7 hari)
- Payment method distribution
- Daily revenue
- Platform fee total
- Ride completion rate

**Test:** Start dashboard → KPI cards tampil dari backend. Buat ride baru → refresh → angka naik.

---

## Scope 7 — GitHub Actions CI/CD Pipeline

**File:** `.github/workflows/ci-cd.yml`

| Stage | Deskripsi | Trigger |
|---|---|---|
| test | `go vet` + `go test` semua module | PR + push main |
| build | `docker build` + push ke ghcr.io | Push main saja |
| deploy-account1..5 | `az containerapp update` per akun | Push main saja |
| health-check | `curl /health/all` + `curl /version` | Setelah deploy |

**Secrets yang perlu di-set manual di GitHub:**
- `AZURE_CREDENTIALS_ACCOUNT1` sampai `AZURE_CREDENTIALS_ACCOUNT5`
- `RESOURCE_GROUP_ACCOUNT1` sampai `RESOURCE_GROUP_ACCOUNT5`
- `GATEWAY_URL`

> Stage `test` dan `build` langsung jalan setelah push tanpa secrets Azure.

**Test:** Push ke GitHub → Actions tab → pipeline hijau sampai stage build.

---

## Scope 8 — Postman Collection

**File:** `furab-backend/docs/postman/furab-demo.postman_collection.json`

21 request berurutan dengan auto-set variables dari response:

| # | Request | Variable yang di-set |
|---|---|---|
| 1 | GET /health/all | — |
| 2 | GET /version | — |
| 3 | POST /api/v1/drivers/ | `driverID` |
| 4 | PUT /api/v1/drivers/{{driverID}}/location | — |
| 5 | POST /api/v1/rides/ | `orderID` |
| 6 | PUT /api/v1/rides/{{orderID}}/assign | — |
| 7 | PUT /api/v1/rides/{{orderID}}/picking-up | — |
| 8 | PUT /api/v1/rides/{{orderID}}/on-the-way | — |
| 9 | PUT /api/v1/rides/{{orderID}}/complete | — |
| 10 | POST /api/v1/payments/ | `paymentID` |
| 11 | PUT /api/v1/payments/{{paymentID}}/capture | — |
| 12 | POST /api/v1/settlements/process | — |
| 13 | POST /api/v1/wallets/credit | — |
| 14 | POST /api/v1/merchants/ | `merchantID` |
| 15 | POST /api/v1/menus/ | — |
| 16 | GET /api/v1/menus/?merchant_id={{merchantID}} | — |
| 17 | POST /api/v1/foodorders/ | `foodOrderID` |
| 18 | PUT /api/v1/foodorders/{{foodOrderID}}/confirm | — |
| 19 | PUT /api/v1/foodorders/{{foodOrderID}}/complete | — |
| 20 | GET /api/v1/rides/summary | — |
| 21 | GET /api/v1/payments/summary | — |

**Test:** Import collection → Run Collection → semua 21 request hijau.

---

## Scope 9 — Azure Deployment (5 Akun)

**Prerequisite:** Scope 1–8 selesai, semua image di-push ke `ghcr.io` via GitHub Actions.

### File yang dibuat

| File | Keterangan |
|---|---|
| `furab-backend/scripts/azure-deploy.sh` | Script deploy per akun (Azure CLI) |
| `furab-backend/scripts/azure-update-urls.sh` | Update env var di api-gateway setelah semua akun deploy |

### Arsitektur Azure

```
Akun 1: PostgreSQL + Redis + api-gateway + auth + user + otp
        ↓ DB_HOST (cross-account public URL)
Akun 2: driver + location + ride-order + matching + pricing + emergency
Akun 3: merchant + menu + cart + food-order + promo
Akun 4: payment + wallet + settlement
Akun 5: notification + email + chat + rating + review + audit-log + dashboard
```

- PostgreSQL: `Azure Database for PostgreSQL Flexible Server (Burstable B1ms)`
- Redis: container biasa di Container Apps environment Akun 1
- Semua Container Apps: `min-replicas 0` (scale-to-zero) untuk hemat biaya
- Service di Akun 2–5 connect ke PostgreSQL Akun 1 via public URL

**Test:**
```bash
curl https://{gateway-url}.azurecontainerapps.io/health/all
curl https://{gateway-url}.azurecontainerapps.io/version
```

---

## Scope 10 — OpenTelemetry (Opsional)

**Target 5 service:** api-gateway, ride-order-service, payment-service, settlement-service, wallet-service

**Perubahan per service:**
1. Tambah dependency `go.opentelemetry.io/otel` ke `go.mod`
2. Fungsi `initTracer()` di `cmd/main.go`
3. Wrap router dengan `otelhttp.NewHandler`

**Tambah ke docker-compose:**
```yaml
jaeger:
  image: jaegertracing/all-in-one:1.55
  ports:
    - "16686:16686"  # Jaeger UI
    - "4318:4318"    # OTLP HTTP
```

**Test:** Jalankan Furab Ride flow → buka `localhost:16686` → trace dari gateway ke semua service inti terlihat.

---

## Demo Checklist Mapping

| Checklist Item (demo-flow.md §18) | Scope |
|---|---|
| API Gateway berjalan | 2, 5, 9 |
| `/health/all` tersedia | 2 |
| `/version` tersedia | 2 |
| Semua service punya `/health` | 1 |
| ride-order-service bisa create/assign/update | 4 (migration fix) |
| payment-service bisa initiate/capture | 4 (migration) |
| settlement-service bisa process | 4 (migration) |
| wallet-service bisa credit/debit/hold/release | 4 (migration) |
| merchant/menu bisa CRUD/search | 4 (migration) |
| food-order full flow | 3 + 4 |
| PostgreSQL + Redis berjalan lokal | 5 |
| Migration + seed data | 4 + 5 |
| Dashboard reporting dari PostgreSQL | 6 |
| GitHub Actions pipeline | 7 |
| Postman collection siap | 8 |
| Deploy ke Azure | 9 |
| OpenTelemetry trace | 10 (opsional) |

---

## Cara Convert ke PDF

**Opsi 1 — VS Code:**
1. Install extension "Markdown PDF"
2. Klik kanan file ini → `Markdown PDF: Export (pdf)`

**Opsi 2 — Pandoc:**
```bash
pandoc docs/implementation-plan.md -o docs/implementation-plan.pdf
```

**Opsi 3 — Browser:**
Buka file `.md` dengan Markdown Viewer extension → Print → Save as PDF
