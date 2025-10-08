-- 데이터베이스 스키마 확인 쿼리

-- 1. 모든 테이블 목록 확인
SELECT TABLE_NAME 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;

-- 2. book 테이블의 컬럼 확인
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'book'
ORDER BY ORDINAL_POSITION;

-- 3. book 테이블 샘플 데이터 확인
SELECT TOP 5 *
FROM book;

-- 4. 카테고리 관련 테이블 찾기
SELECT TABLE_NAME 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_NAME LIKE '%category%' 
   OR TABLE_NAME LIKE '%genre%'
   OR TABLE_NAME LIKE '%type%'
ORDER BY TABLE_NAME;

-- 5. book 테이블과 관련된 외래키 확인
SELECT 
    fk.name AS ForeignKey,
    OBJECT_NAME(fk.parent_object_id) AS TableName,
    COL_NAME(fc.parent_object_id, fc.parent_column_id) AS ColumnName,
    OBJECT_NAME(fk.referenced_object_id) AS ReferencedTable,
    COL_NAME(fc.referenced_object_id, fc.referenced_column_id) AS ReferencedColumn
FROM sys.foreign_keys AS fk
INNER JOIN sys.foreign_key_columns AS fc 
    ON fk.object_id = fc.constraint_object_id
WHERE OBJECT_NAME(fk.parent_object_id) = 'book'
   OR OBJECT_NAME(fk.referenced_object_id) = 'book';
