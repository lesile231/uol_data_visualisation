-- 추가 차트용 데이터 추출 쿼리

-- 1. 가격대별 판매 분석 (Treemap용)
-- 파일명: price_category_sales.txt
SELECT 
    CASE 
        WHEN ol.price < 5 THEN 'Budget Books (Under $5)'
        WHEN ol.price >= 5 AND ol.price < 10 THEN 'Value Books ($5-$10)'
        WHEN ol.price >= 10 AND ol.price < 15 THEN 'Standard Books ($10-$15)'
        WHEN ol.price >= 15 AND ol.price < 20 THEN 'Premium Books ($15-$20)'
        ELSE 'Luxury Books (Over $20)'
    END as category_name,
    COUNT(DISTINCT b.book_id) as book_count,
    COUNT(ol.line_id) as total_quantity,
    ROUND(SUM(ol.price), 2) as total_revenue,
    ROUND(AVG(ol.price), 2) as avg_price
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id
INNER JOIN cust_order co ON ol.order_id = co.order_id
INNER JOIN order_history oh ON co.order_id = oh.order_id
INNER JOIN order_status os ON oh.status_id = os.status_id
WHERE os.status_value = 'Delivered'
GROUP BY 
    CASE 
        WHEN ol.price < 5 THEN 'Budget Books (Under $5)'
        WHEN ol.price >= 5 AND ol.price < 10 THEN 'Value Books ($5-$10)'
        WHEN ol.price >= 10 AND ol.price < 15 THEN 'Standard Books ($10-$15)'
        WHEN ol.price >= 15 AND ol.price < 20 THEN 'Premium Books ($15-$20)'
        ELSE 'Luxury Books (Over $20)'
    END
ORDER BY total_revenue DESC;


-- 2. 주문 상태 전환 흐름 (Sankey용)
-- 파일명: order_status_flow.txt
WITH StatusChanges AS (
    SELECT 
        oh1.order_id,
        os1.status_value as from_status,
        os2.status_value as to_status,
        oh1.status_date as from_date,
        oh2.status_date as to_date
    FROM order_history oh1
    INNER JOIN order_history oh2 ON oh1.order_id = oh2.order_id 
        AND oh2.status_date > oh1.status_date
    INNER JOIN order_status os1 ON oh1.status_id = os1.status_id
    INNER JOIN order_status os2 ON oh2.status_id = os2.status_id
    WHERE NOT EXISTS (
        SELECT 1 
        FROM order_history oh3 
        WHERE oh3.order_id = oh1.order_id 
        AND oh3.status_date > oh1.status_date 
        AND oh3.status_date < oh2.status_date
    )
)
SELECT 
    from_status,
    to_status,
    COUNT(*) as flow_count
FROM StatusChanges
GROUP BY from_status, to_status
ORDER BY flow_count DESC;


-- 3. 가격대별 판매 분포 (Donut용)
-- 파일명: price_range_sales.txt
SELECT 
    CASE 
        WHEN ol.price < 5 THEN 'Under $5'
        WHEN ol.price >= 5 AND ol.price < 10 THEN '$5 - $10'
        WHEN ol.price >= 10 AND ol.price < 15 THEN '$10 - $15'
        WHEN ol.price >= 15 AND ol.price < 20 THEN '$15 - $20'
        ELSE 'Over $20'
    END as price_range,
    COUNT(DISTINCT b.book_id) as book_count,
    COUNT(ol.line_id) as total_sold,
    ROUND(SUM(ol.price), 2) as total_revenue
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id
INNER JOIN cust_order co ON ol.order_id = co.order_id
INNER JOIN order_history oh ON co.order_id = oh.order_id
INNER JOIN order_status os ON oh.status_id = os.status_id
WHERE os.status_value = 'Delivered'
GROUP BY 
    CASE 
        WHEN ol.price < 5 THEN 'Under $5'
        WHEN ol.price >= 5 AND ol.price < 10 THEN '$5 - $10'
        WHEN ol.price >= 10 AND ol.price < 15 THEN '$10 - $15'
        WHEN ol.price >= 15 AND ol.price < 20 THEN '$15 - $20'
        ELSE 'Over $20'
    END
ORDER BY 
    CASE 
        WHEN CASE 
            WHEN ol.price < 5 THEN 'Under $5'
            WHEN ol.price >= 5 AND ol.price < 10 THEN '$5 - $10'
            WHEN ol.price >= 10 AND ol.price < 15 THEN '$10 - $15'
            WHEN ol.price >= 15 AND ol.price < 20 THEN '$15 - $20'
            ELSE 'Over $20'
        END = 'Under $5' THEN 1
        WHEN CASE 
            WHEN ol.price < 5 THEN 'Under $5'
            WHEN ol.price >= 5 AND ol.price < 10 THEN '$5 - $10'
            WHEN ol.price >= 10 AND ol.price < 15 THEN '$10 - $15'
            WHEN ol.price >= 15 AND ol.price < 20 THEN '$15 - $20'
            ELSE 'Over $20'
        END = '$5 - $10' THEN 2
        WHEN CASE 
            WHEN ol.price < 5 THEN 'Under $5'
            WHEN ol.price >= 5 AND ol.price < 10 THEN '$5 - $10'
            WHEN ol.price >= 10 AND ol.price < 15 THEN '$10 - $15'
            WHEN ol.price >= 15 AND ol.price < 20 THEN '$15 - $20'
            ELSE 'Over $20'
        END = '$10 - $15' THEN 3
        WHEN CASE 
            WHEN ol.price < 5 THEN 'Under $5'
            WHEN ol.price >= 5 AND ol.price < 10 THEN '$5 - $10'
            WHEN ol.price >= 10 AND ol.price < 15 THEN '$10 - $15'
            WHEN ol.price >= 15 AND ol.price < 20 THEN '$15 - $20'
            ELSE 'Over $20'
        END = '$15 - $20' THEN 4
        ELSE 5
    END;


-- 4. 페이지 수 범위별 판매 (Donut용)
-- 파일명: page_range_sales.txt
SELECT 
    CASE 
        WHEN b.num_pages < 100 THEN 'Under 100 pages'
        WHEN b.num_pages >= 100 AND b.num_pages < 200 THEN '100-200 pages'
        WHEN b.num_pages >= 200 AND b.num_pages < 300 THEN '200-300 pages'
        WHEN b.num_pages >= 300 AND b.num_pages < 500 THEN '300-500 pages'
        ELSE 'Over 500 pages'
    END as page_range,
    COUNT(DISTINCT b.book_id) as book_count,
    COUNT(ol.line_id) as total_sold,
    ROUND(AVG(b.num_pages), 0) as avg_pages
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id
INNER JOIN cust_order co ON ol.order_id = co.order_id
INNER JOIN order_history oh ON co.order_id = oh.order_id
INNER JOIN order_status os ON oh.status_id = os.status_id
WHERE os.status_value = 'Delivered'
GROUP BY 
    CASE 
        WHEN b.num_pages < 100 THEN 'Under 100 pages'
        WHEN b.num_pages >= 100 AND b.num_pages < 200 THEN '100-200 pages'
        WHEN b.num_pages >= 200 AND b.num_pages < 300 THEN '200-300 pages'
        WHEN b.num_pages >= 300 AND b.num_pages < 500 THEN '300-500 pages'
        ELSE 'Over 500 pages'
    END
ORDER BY 
    CASE 
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100 pages'
            WHEN b.num_pages >= 100 AND b.num_pages < 200 THEN '100-200 pages'
            WHEN b.num_pages >= 200 AND b.num_pages < 300 THEN '200-300 pages'
            WHEN b.num_pages >= 300 AND b.num_pages < 500 THEN '300-500 pages'
            ELSE 'Over 500 pages'
        END = 'Under 100 pages' THEN 1
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100 pages'
            WHEN b.num_pages >= 100 AND b.num_pages < 200 THEN '100-200 pages'
            WHEN b.num_pages >= 200 AND b.num_pages < 300 THEN '200-300 pages'
            WHEN b.num_pages >= 300 AND b.num_pages < 500 THEN '300-500 pages'
            ELSE 'Over 500 pages'
        END = '100-200 pages' THEN 2
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100 pages'
            WHEN b.num_pages >= 100 AND b.num_pages < 200 THEN '100-200 pages'
            WHEN b.num_pages >= 200 AND b.num_pages < 300 THEN '200-300 pages'
            WHEN b.num_pages >= 300 AND b.num_pages < 500 THEN '300-500 pages'
            ELSE 'Over 500 pages'
        END = '200-300 pages' THEN 3
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100 pages'
            WHEN b.num_pages >= 100 AND b.num_pages < 200 THEN '100-200 pages'
            WHEN b.num_pages >= 200 AND b.num_pages < 300 THEN '200-300 pages'
            WHEN b.num_pages >= 300 AND b.num_pages < 500 THEN '300-500 pages'
            ELSE 'Over 500 pages'
        END = '300-500 pages' THEN 4
        ELSE 5
    END;


-- 5. 월별 판매 추이 (Line Chart용)
-- 파일명: monthly_sales.txt
SELECT 
    YEAR(co.order_date) as year,
    MONTH(co.order_date) as month,
    COUNT(DISTINCT co.order_id) as order_count,
    COUNT(ol.line_id) as total_quantity,
    ROUND(SUM(ol.price), 2) as total_revenue
FROM cust_order co
INNER JOIN order_line ol ON co.order_id = ol.order_id
INNER JOIN order_history oh ON co.order_id = oh.order_id
INNER JOIN order_status os ON oh.status_id = os.status_id
WHERE os.status_value = 'Delivered'
GROUP BY YEAR(co.order_date), MONTH(co.order_date)
ORDER BY year, month;


-- 6. Top 10 베스트셀러 (Horizontal Bar용)
-- 파일명: top_bestsellers.txt
SELECT TOP 10
    b.title,
    COUNT(ol.line_id) as books_sold,
    ROUND(AVG(ol.price), 2) as avg_price,
    ROUND(SUM(ol.price), 2) as total_revenue
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id
INNER JOIN cust_order co ON ol.order_id = co.order_id
INNER JOIN order_history oh ON co.order_id = oh.order_id
INNER JOIN order_status os ON oh.status_id = os.status_id
WHERE os.status_value = 'Delivered'
GROUP BY b.book_id, b.title
ORDER BY books_sold DESC;
