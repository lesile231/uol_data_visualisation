-- 페이지 수와 판매량 관계 검증 쿼리

-- 1. 기본 통계 확인
SELECT 
    'Total Books' as metric,
    COUNT(DISTINCT book_id) as value
FROM book
UNION ALL
SELECT 
    'Books with Sales' as metric,
    COUNT(DISTINCT b.book_id) as value
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id;

-- 2. 페이지 수별 판매 (간단 버전)
SELECT 
    CASE 
        WHEN b.num_pages < 100 THEN 'Under 100'
        WHEN b.num_pages < 200 THEN '100-200'
        WHEN b.num_pages < 300 THEN '200-300'
        WHEN b.num_pages < 500 THEN '300-500'
        ELSE 'Over 500'
    END as page_range,
    COUNT(DISTINCT b.book_id) as unique_books,
    COUNT(ol.line_id) as total_orders,
    ROUND(AVG(b.num_pages), 0) as avg_pages
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id
GROUP BY 
    CASE 
        WHEN b.num_pages < 100 THEN 'Under 100'
        WHEN b.num_pages < 200 THEN '100-200'
        WHEN b.num_pages < 300 THEN '200-300'
        WHEN b.num_pages < 500 THEN '300-500'
        ELSE 'Over 500'
    END
ORDER BY 
    CASE 
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100'
            WHEN b.num_pages < 200 THEN '100-200'
            WHEN b.num_pages < 300 THEN '200-300'
            WHEN b.num_pages < 500 THEN '300-500'
            ELSE 'Over 500'
        END = 'Under 100' THEN 1
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100'
            WHEN b.num_pages < 200 THEN '100-200'
            WHEN b.num_pages < 300 THEN '200-300'
            WHEN b.num_pages < 500 THEN '300-500'
            ELSE 'Over 500'
        END = '100-200' THEN 2
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100'
            WHEN b.num_pages < 200 THEN '100-200'
            WHEN b.num_pages < 300 THEN '200-300'
            WHEN b.num_pages < 500 THEN '300-500'
            ELSE 'Over 500'
        END = '200-300' THEN 3
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100'
            WHEN b.num_pages < 200 THEN '100-200'
            WHEN b.num_pages < 300 THEN '200-300'
            WHEN b.num_pages < 500 THEN '300-500'
            ELSE 'Over 500'
        END = '300-500' THEN 4
        ELSE 5
    END;

-- 3. 페이지 수별 평균 판매량 (책당)
SELECT 
    CASE 
        WHEN b.num_pages < 100 THEN 'Under 100'
        WHEN b.num_pages < 200 THEN '100-200'
        WHEN b.num_pages < 300 THEN '200-300'
        WHEN b.num_pages < 500 THEN '300-500'
        ELSE 'Over 500'
    END as page_range,
    COUNT(DISTINCT b.book_id) as book_count,
    COUNT(ol.line_id) as total_sales,
    ROUND(CAST(COUNT(ol.line_id) AS FLOAT) / COUNT(DISTINCT b.book_id), 2) as avg_sales_per_book
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id
GROUP BY 
    CASE 
        WHEN b.num_pages < 100 THEN 'Under 100'
        WHEN b.num_pages < 200 THEN '100-200'
        WHEN b.num_pages < 300 THEN '200-300'
        WHEN b.num_pages < 500 THEN '300-500'
        ELSE 'Over 500'
    END
ORDER BY 
    CASE 
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100'
            WHEN b.num_pages < 200 THEN '100-200'
            WHEN b.num_pages < 300 THEN '200-300'
            WHEN b.num_pages < 500 THEN '300-500'
            ELSE 'Over 500'
        END = 'Under 100' THEN 1
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100'
            WHEN b.num_pages < 200 THEN '100-200'
            WHEN b.num_pages < 300 THEN '200-300'
            WHEN b.num_pages < 500 THEN '300-500'
            ELSE 'Over 500'
        END = '100-200' THEN 2
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100'
            WHEN b.num_pages < 200 THEN '100-200'
            WHEN b.num_pages < 300 THEN '200-300'
            WHEN b.num_pages < 500 THEN '300-500'
            ELSE 'Over 500'
        END = '200-300' THEN 3
        WHEN CASE 
            WHEN b.num_pages < 100 THEN 'Under 100'
            WHEN b.num_pages < 200 THEN '100-200'
            WHEN b.num_pages < 300 THEN '200-300'
            WHEN b.num_pages < 500 THEN '300-500'
            ELSE 'Over 500'
        END = '300-500' THEN 4
        ELSE 5
    END;

-- 4. 상관관계 확인 (페이지 수 vs 판매량)
SELECT 
    b.book_id,
    b.title,
    b.num_pages,
    COUNT(ol.line_id) as times_sold
FROM book b
LEFT JOIN order_line ol ON b.book_id = ol.book_id
GROUP BY b.book_id, b.title, b.num_pages
ORDER BY times_sold DESC;

-- 5. 페이지 수 분포 확인
SELECT 
    MIN(num_pages) as min_pages,
    MAX(num_pages) as max_pages,
    AVG(num_pages) as avg_pages,
    COUNT(*) as total_books
FROM book;
