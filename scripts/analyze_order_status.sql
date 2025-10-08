-- 주문 상태 분석 쿼리

-- 1. 모든 주문 상태 확인
SELECT DISTINCT 
    os.status_id,
    os.status_value,
    COUNT(*) as order_count
FROM order_status os
LEFT JOIN order_history oh ON os.status_id = oh.status_id
GROUP BY os.status_id, os.status_value
ORDER BY order_count DESC;

-- 2. 주문 상태별 판매 집계
SELECT 
    os.status_value,
    COUNT(DISTINCT co.order_id) as total_orders,
    COUNT(ol.line_id) as total_items,
    SUM(ol.price) as total_revenue
FROM order_status os
INNER JOIN order_history oh ON os.status_id = oh.status_id
INNER JOIN cust_order co ON oh.order_id = co.order_id
INNER JOIN order_line ol ON co.order_id = ol.order_id
GROUP BY os.status_value
ORDER BY total_revenue DESC;

-- 3. 배송 완료된 주문만 - 책별 판매 현황
SELECT 
    b.book_id,
    b.title,
    b.num_pages,
    COUNT(ol.line_id) AS books_sold,
    ROUND(AVG(ol.price), 2) AS avg_price,
    ROUND(SUM(ol.price), 2) AS total_revenue
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id
INNER JOIN cust_order co ON ol.order_id = co.order_id
INNER JOIN order_history oh ON co.order_id = oh.order_id
INNER JOIN order_status os ON oh.status_id = os.status_id
WHERE os.status_value IN ('Delivered', 'Complete', 'Shipped')  -- 완료/배송 상태
GROUP BY b.book_id, b.title, b.num_pages
HAVING COUNT(ol.line_id) > 0
ORDER BY books_sold DESC;

-- 4. 주문 진행 상태별 분포
SELECT 
    os.status_value,
    COUNT(DISTINCT oh.order_id) as order_count,
    CAST(COUNT(DISTINCT oh.order_id) * 100.0 / 
         (SELECT COUNT(DISTINCT order_id) FROM order_history) AS DECIMAL(5,2)) as percentage
FROM order_status os
INNER JOIN order_history oh ON os.status_id = oh.status_id
GROUP BY os.status_value
ORDER BY order_count DESC;

-- 5. 최신 주문 상태만 가져오기 (각 주문의 마지막 상태)
WITH LatestStatus AS (
    SELECT 
        oh.order_id,
        oh.status_id,
        oh.status_date,
        ROW_NUMBER() OVER (PARTITION BY oh.order_id ORDER BY oh.status_date DESC) as rn
    FROM order_history oh
)
SELECT 
    os.status_value,
    COUNT(*) as order_count
FROM LatestStatus ls
INNER JOIN order_status os ON ls.status_id = os.status_id
WHERE ls.rn = 1  -- 최신 상태만
GROUP BY os.status_value
ORDER BY order_count DESC;
