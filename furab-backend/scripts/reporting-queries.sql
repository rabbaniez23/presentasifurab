-- ==========================================
-- FURAB ANALYTICS REPORTING QUERIES FOR DEMO 10
-- ==========================================

-- 1. Total ride by status
-- Database: ride_order_service
-- Description: Retrieves the total count of ride orders grouped by their current status.
SELECT status, COUNT(*) AS count
FROM ride_orders
GROUP BY status
ORDER BY count DESC;


-- 2. Daily ride trend (last 7 days)
-- Database: ride_order_service
-- Description: Analyzes the number of daily ride orders over the past week.
SELECT DATE(created_at) AS order_date, COUNT(*) AS total_rides
FROM ride_orders
WHERE created_at >= NOW() - INTERVAL '7 days'
GROUP BY DATE(created_at)
ORDER BY order_date ASC;


-- 3. Payment method distribution
-- Database: payment_service
-- Description: Tracks the distribution of transaction counts across payment methods.
SELECT pm.method_name, COUNT(p.id) AS payment_count
FROM payments p
JOIN payment_methods pm ON p.method_id = pm.id
GROUP BY pm.method_name
ORDER BY payment_count DESC;


-- 4. Daily revenue (captured payments)
-- Database: payment_service
-- Description: Summarizes daily revenue (final amount of captured payments) for the last 7 days.
SELECT DATE(transaction_time) AS txn_date, SUM(final_amount) AS revenue
FROM payments
WHERE payment_status = 'captured'
  AND transaction_time >= NOW() - INTERVAL '7 days'
GROUP BY DATE(transaction_time)
ORDER BY txn_date ASC;


-- 5. Platform fee total
-- Database: settlement_service
-- Description: Calculates total platform fees generated from successfully settled orders.
SELECT COALESCE(SUM(platform_fee), 0.0) AS total_platform_fee
FROM settlements
WHERE status = 'success';


-- 6. Ride completion rate
-- Database: ride_order_service
-- Description: Measures the percentage of successful ride completions.
SELECT 
  COUNT(*) AS total_rides,
  COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed_rides,
  ROUND(
    (COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0)::numeric / NULLIF(COUNT(*), 0)) * 100, 
    2
  ) AS completion_rate_percentage
FROM ride_orders;
