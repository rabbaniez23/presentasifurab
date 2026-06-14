-- Furab Seed Demo Data
-- Run with: psql -U furab -h localhost -f scripts/seed-demo.sql

-- 1. Seed user_service
\c user_service;

INSERT INTO users (user_id, name, phone, email, status) VALUES
('usr-001', 'Rian Anggoro', '081234567890', 'rian.anggoro@gmail.com', 'active'),
('usr-002', 'Siti Rahma', '081234567891', 'siti.rahma@gmail.com', 'active'),
('usr-003', 'Budi Santoso', '081234567892', 'budi.santoso@gmail.com', 'active')
ON CONFLICT (user_id) DO UPDATE SET
name = EXCLUDED.name,
phone = EXCLUDED.phone,
email = EXCLUDED.email,
status = EXCLUDED.status;

-- 2. Seed driver_service
\c driver_service;

INSERT INTO drivers (driver_id, name, phone, vehicle_type, status) VALUES
('drv-001', 'Joko Susilo', '082134567890', 'MOTORCYCLE', 'ONLINE'),
('drv-002', 'Agus Prayogo', '082134567891', 'CAR', 'ONLINE'),
('drv-003', 'Hendra Wijaya', '082134567892', 'MOTORCYCLE', 'OFFLINE')
ON CONFLICT (driver_id) DO UPDATE SET
name = EXCLUDED.name,
phone = EXCLUDED.phone,
vehicle_type = EXCLUDED.vehicle_type,
status = EXCLUDED.status;

INSERT INTO driver_locations (driver_id, latitude, longitude, updated_at) VALUES
('drv-001', -6.2088, 106.8456, NOW()),
('drv-002', -6.2100, 106.8400, NOW())
ON CONFLICT (driver_id) DO UPDATE SET
latitude = EXCLUDED.latitude,
longitude = EXCLUDED.longitude,
updated_at = EXCLUDED.updated_at;

-- 3. Seed wallet_service
\c wallet_service;

INSERT INTO wallets (wallet_id, user_id, balance) VALUES
('wlt-usr-001', 'usr-001', 500000.0),
('wlt-usr-002', 'usr-002', 750000.0),
('wlt-usr-003', 'usr-003', 100000.0),
('wlt-drv-001', 'drv-001', 50000.0),
('wlt-drv-002', 'drv-002', 120000.0)
ON CONFLICT (user_id) DO UPDATE SET
balance = EXCLUDED.balance;

-- 4. Seed merchant_service
\c merchant_service;

INSERT INTO merchants (id, name, address, description, rating, is_open) VALUES
('mer-001', 'Nasi Goreng Kambing Kebon Sirih', 'Jl. Kebon Sirih Barat Dalam, Menteng, Jakarta Pusat', 'Kuliner nasi goreng legendaris sejak tahun 1958', 4.7, TRUE),
('mer-002', 'Bakmi GM - Thamrin', 'Jl. M.H. Thamrin No. 8, Jakarta Pusat', 'Bakmi lezat dengan berbagai pilihan topping', 4.5, TRUE),
('mer-003', 'Kopi Kenangan - Sudirman', 'Menara Mandiri, Jl. Jend. Sudirman, Jakarta Selatan', 'Kopi susu kekinian cita rasa Indonesia', 4.6, TRUE)
ON CONFLICT (id) DO UPDATE SET
name = EXCLUDED.name,
address = EXCLUDED.address,
description = EXCLUDED.description,
rating = EXCLUDED.rating,
is_open = EXCLUDED.is_open;

-- 5. Seed menu_service
\c menu_service;

INSERT INTO menus (id, merchant_id, name, description, price, category, image_url, is_available) VALUES
('mnu-001', 'mer-001', 'Nasi Goreng Kambing Biasa', 'Nasi goreng dengan bumbu rempah khas dan irisan daging kambing empuk', 45000.0, 'Makanan', 'https://example.com/nasgor-kambing.jpg', TRUE),
('mnu-002', 'mer-001', 'Nasi Goreng Ayam', 'Nasi goreng gurih dengan suwiran ayam dan telur dadar', 35000.0, 'Makanan', 'https://example.com/nasgor-ayam.jpg', TRUE),
('mnu-003', 'mer-001', 'Es Teh Manis', 'Minuman teh segar manis dingin', 8000.0, 'Minuman', 'https://example.com/es-teh.jpg', TRUE),
('mnu-004', 'mer-002', 'Bakmi Spesial GM', 'Bakmi dengan saus ayam jamur khas Bakmi GM', 38000.0, 'Makanan', 'https://example.com/bakmi-gm.jpg', TRUE),
('mnu-005', 'mer-002', 'Pangsit Goreng (5 pcs)', 'Pangsit goreng legendaris yang renyah dan gurih', 22000.0, 'Cemilan', 'https://example.com/pangsit.jpg', TRUE),
('mnu-006', 'mer-003', 'Kopi Kenangan Mantan', 'Kopi susu gula aren andalan', 18000.0, 'Minuman', 'https://example.com/kopi-mantan.jpg', TRUE),
('mnu-007', 'mer-003', 'Roti Cokelat Klasik', 'Roti manis isi cokelat lembut', 12000.0, 'Cemilan', 'https://example.com/roti.jpg', TRUE)
ON CONFLICT (id) DO UPDATE SET
name = EXCLUDED.name,
description = EXCLUDED.description,
price = EXCLUDED.price,
category = EXCLUDED.category,
image_url = EXCLUDED.image_url,
is_available = EXCLUDED.is_available;

-- 6. Seed pricing_service
\c pricing_service;

INSERT INTO pricing_rules (rule_id, type, value, description) VALUES
('rule-001', 'delivery', 5000.0, 'Biaya pengantaran per kilometer untuk layanan makanan'),
('rule-002', 'service', 0.05, 'Biaya layanan aplikasi (5% dari total pembelanjaan)'),
('rule-003', 'tax', 0.0, 'Persentase pajak (saat ini dinonaktifkan / 0%)'),
('rule-004', 'ride-base', 8000.0, 'Tarif dasar layanan transportasi ride-hailing'),
('rule-005', 'ride-per-km', 3000.0, 'Tarif transportasi per kilometer berikutnya')
ON CONFLICT (rule_id) DO UPDATE SET
type = EXCLUDED.type,
value = EXCLUDED.value,
description = EXCLUDED.description;

-- 7. Seed promo_service
\c promo_service;

INSERT INTO promos (promo_id, code, discount_type, discount_value, min_purchase, max_discount, expiry_date, usage_limit, usage_count) VALUES
('prm-001', 'DISKONHEMAT', 'percentage', 0.1, 50000.0, 20000.0, '2027-12-31 23:59:59+07', 1000, 0),
('prm-002', 'PROMO50', 'fixed', 50000.0, 100000.0, 50000.0, '2027-12-31 23:59:59+07', 500, 0),
('prm-003', 'GRATISONGKIR', 'fixed', 15000.0, 30000.0, 15000.0, '2027-12-31 23:59:59+07', 2000, 0)
ON CONFLICT (promo_id) DO UPDATE SET
code = EXCLUDED.code,
discount_type = EXCLUDED.discount_type,
discount_value = EXCLUDED.discount_value,
min_purchase = EXCLUDED.min_purchase,
max_discount = EXCLUDED.max_discount,
expiry_date = EXCLUDED.expiry_date,
usage_limit = EXCLUDED.usage_limit;

-- 8. Seed payment_service
\c payment_service;

INSERT INTO payment_methods (id, method_name, provider, created_at, updated_at) VALUES
('pm-001', 'Furab Pay (E-Wallet)', 'furab-pay', NOW(), NOW()),
('pm-002', 'Cash on Delivery', 'cash', NOW(), NOW()),
('pm-003', 'Credit Card', 'stripe', NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
method_name = EXCLUDED.method_name,
provider = EXCLUDED.provider;
