-- 실제 판매 완료된 데이터만 추출하는 쿼리
-- order_history와 order_status를 join하여 배송 완료된 주문만 집계

SELECT 
    b.book_id,
    b.title,
    b.num_pages,
    COUNT(ol.line_id) AS books_sold,
    ROUND(AVG(ol.price), 2) AS avg_price
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id
INNER JOIN cust_order co ON ol.order_id = co.order_id
INNER JOIN order_history oh ON co.order_id = oh.order_id
INNER JOIN order_status os ON oh.status_id = os.status_id
WHERE os.status_value = 'Delivered'  -- 배송 완료된 주문만
  OR os.status_value = 'Complete'    -- 또는 완료된 주문만
GROUP BY b.book_id, b.title, b.num_pages
ORDER BY books_sold DESC;

-- 주문 상태 확인 쿼리 (어떤 status_value가 있는지 확인)
-- SELECT DISTINCT status_value FROM order_status;

-- 결과를 TSV로 내보내기:
-- 1. 쿼리 실행
-- 2. 결과 우클릭 → "Save Results As..." → "books_sales_data.txt" (Tab delimited)
-- 3. python scripts/convert_tsv_to_json.py 실행
