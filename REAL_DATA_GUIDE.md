# 실제 데이터 사용 가이드

현재 대시보드는 **시뮬레이션된 랜덤 데이터**를 사용하고 있습니다.
실제 SQL Server의 데이터를 사용하려면 다음 방법 중 하나를 선택하세요.

## 방법 1: SQL Server에서 JSON 직접 추출 (권장)

### 1단계: SQL Server에서 쿼리 실행

**중요**: 주문 상태를 확인하여 **실제 판매 완료된** 주문만 집계합니다!

```sql
-- SQL Server Management Studio에서 실행
-- 배송 완료된 주문만 집계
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
WHERE os.status_value = 'Delivered'  -- 배송 완료
  OR os.status_value = 'Complete'    -- 또는 완료
GROUP BY b.book_id, b.title, b.num_pages
ORDER BY books_sold DESC;
```

**주문 상태 확인**:
```sql
-- 어떤 status_value가 있는지 먼저 확인
SELECT DISTINCT status_value FROM order_status;
```

### 2단계: 결과를 파일로 저장

결과를 복사해서 `public/data/books_sales_data.json`에 저장

### 3단계: 대시보드 새로고침

```bash
npm run dev
```

---

## 방법 2: Python으로 SQL Server 연결

### 1단계: 패키지 설치

```bash
pip install pyodbc
```

### 2단계: 연결 스크립트 작성

`scripts/extract_from_db.py` 파일:

```python
import pyodbc
import json

# SQL Server 연결 정보
server = 'your_server_name'
database = 'gravity_books'
username = 'your_username'
password = 'your_password'

# 연결 문자열
conn_str = f'DRIVER={{ODBC Driver 17 for SQL Server}};SERVER={server};DATABASE={database};UID={username};PWD={password}'

# 연결
conn = pyodbc.connect(conn_str)
cursor = conn.cursor()

# 쿼리 실행
query = """
SELECT 
    b.book_id,
    b.title,
    b.num_pages,
    COUNT(ol.line_id) AS books_sold,
    ROUND(AVG(ol.price), 2) AS avg_price
FROM book b
INNER JOIN order_line ol ON b.book_id = ol.book_id
GROUP BY b.book_id, b.title, b.num_pages
ORDER BY books_sold DESC
"""

cursor.execute(query)

# 결과를 JSON으로 변환
columns = [column[0] for column in cursor.description]
results = []
for row in cursor.fetchall():
    results.append(dict(zip(columns, row)))

# JSON 파일로 저장
with open('../public/data/books_sales_data.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=2, ensure_ascii=False)

print(f"Extracted {len(results)} books with sales data")

conn.close()
```

### 3단계: 스크립트 실행

```bash
python scripts/extract_from_db.py
```

---

## 방법 3: CSV 파일 사용

### 1단계: SQL Server에서 CSV로 내보내기

1. 쿼리 실행
2. 결과 우클릭 → "Save Results As..." → CSV 선택
3. `books_sales.csv`로 저장

### 2단계: CSV를 JSON으로 변환

`scripts/csv_to_json.py`:

```python
import csv
import json

# CSV 읽기
with open('books_sales.csv', 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    data = list(reader)

# 데이터 타입 변환
for row in data:
    row['book_id'] = int(row['book_id'])
    row['num_pages'] = int(row['num_pages'])
    row['books_sold'] = int(row['books_sold'])
    row['avg_price'] = float(row['avg_price'])

# JSON으로 저장
with open('../public/data/books_sales_data.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print(f"Converted {len(data)} records")
```

---

## 현재 시뮬레이션 데이터의 문제점

- **랜덤 생성**: 실제 판매 패턴과 무관
- **book_id 4708 (Creepshow)**: 실제로는 8개 판매되었지만, 시뮬레이션에서는 다른 값
- **가격**: 실제 `order_line.price`가 아닌 랜덤 값 ($5-$20)

## 실제 데이터 사용 시 장점

✅ 정확한 판매 수량
✅ 실제 가격 데이터
✅ 의미 있는 상관관계 분석
✅ 신뢰할 수 있는 인사이트

---

## 빠른 테스트: 수동으로 데이터 입력

실제 데이터가 적다면 수동으로 JSON 파일을 만들 수도 있습니다:

```json
[
  {
    "book_id": 4708,
    "title": "Creepshow",
    "num_pages": 66,
    "books_sold": 8,
    "avg_price": 13.24
  },
  {
    "book_id": 1234,
    "title": "Another Book",
    "num_pages": 300,
    "books_sold": 5,
    "avg_price": 15.50
  }
]
```

이 파일을 `public/data/books_sales_data.json`에 저장하면 됩니다.
