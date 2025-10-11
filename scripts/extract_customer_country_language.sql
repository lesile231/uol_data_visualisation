-- Customer Country and Language Sales Analysis
-- This query extracts sales data grouped by customer country and book language

SELECT 
    c.country_name,
    l.language_name,
    COUNT(DISTINCT b.book_id) as num_books,
    SUM(ol.quantity) as total_books_sold,
    CAST(SUM(ol.quantity) AS FLOAT) / COUNT(DISTINCT b.book_id) as avg_books_sold_per_title
FROM order_line ol
JOIN cust_order co ON ol.order_id = co.order_id
JOIN customer cust ON co.customer_id = cust.customer_id
JOIN address a ON cust.address_id = a.address_id
JOIN country c ON a.country_id = c.country_id
JOIN book b ON ol.book_id = b.book_id
JOIN book_language bl ON b.book_id = bl.book_id
JOIN language l ON bl.language_id = l.language_id
WHERE co.order_date >= '2023-01-01'  -- Last 2+ years of data
GROUP BY c.country_name, l.language_name
HAVING SUM(ol.quantity) > 0
ORDER BY c.country_name, total_books_sold DESC;
