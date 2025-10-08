# 📊 차트 데이터 추출 가이드

다양한 차트를 위한 데이터 추출 방법입니다.

## 🎯 차트별 필요 데이터

### 1. **Donut Chart** - 주문 상태 분포
- **파일**: `latest_order_status.txt` ✅ (이미 있음)
- **용도**: 각 주문의 최신 상태 비율
- **차트**: 주문 상태별 분포를 도넛 차트로 표현

### 2. **Donut Chart** - 가격대별 판매
- **파일**: `price_range_sales.txt`
- **쿼리**: `extract_chart_data.sql` - Query #3
- **용도**: 가격대별 판매량 분포

### 3. **Donut Chart** - 페이지 수 범위별 판매
- **파일**: `page_range_sales.txt`
- **쿼리**: `extract_chart_data.sql` - Query #4
- **용도**: 책 두께별 판매 패턴 분석

### 4. **TreeMap** - 가격대별 판매 분석
- **파일**: `price_category_sales.txt`
- **쿼리**: `extract_chart_data.sql` - Query #1
- **용도**: 가격대별 매출 비중을 시각화 (Budget/Value/Standard/Premium/Luxury)

### 5. **Sankey Diagram** - 주문 상태 흐름
- **파일**: `order_status_flow.txt`
- **쿼리**: `extract_chart_data.sql` - Query #2
- **용도**: 주문이 어떤 상태에서 다른 상태로 변경되는지 흐름 표현

### 6. **Line Chart** - 월별 판매 추이
- **파일**: `monthly_sales.txt`
- **쿼리**: `extract_chart_data.sql` - Query #5
- **용도**: 시간에 따른 판매 트렌드

### 7. **Horizontal Bar** - Top 10 베스트셀러
- **파일**: `top_bestsellers.txt`
- **쿼리**: `extract_chart_data.sql` - Query #6
- **용도**: 가장 많이 팔린 책 순위

---

## 🚀 사용 방법

### 1단계: SQL Server에서 쿼리 실행

```sql
-- scripts/extract_chart_data.sql 파일 열기
-- 각 쿼리를 순서대로 실행
```

### 2단계: 결과를 TSV로 저장

각 쿼리 결과를 우클릭 → "Save Results As..." → 해당 파일명으로 저장
- 저장 위치: `public/data/`
- 형식: Tab delimited (`.txt`)

| 쿼리 | 파일명 | 설명 |
|------|--------|------|
| Query #1 | `price_category_sales.txt` | 가격대별 판매 분석 (TreeMap) |
| Query #2 | `order_status_flow.txt` | 주문 상태 흐름 (Sankey) |
| Query #3 | `price_range_sales.txt` | 가격대별 판매 (Donut) |
| Query #4 | `page_range_sales.txt` | 페이지 수별 판매 (Donut) |
| Query #5 | `monthly_sales.txt` | 월별 판매 추이 (Line) |
| Query #6 | `top_bestsellers.txt` | Top 10 베스트셀러 (Bar) |

### 3단계: JSON 변환

```bash
python scripts/convert_all_data.py
```

모든 TSV 파일이 자동으로 JSON으로 변환됩니다!

---

## 📦 생성되는 JSON 파일

### 기본 데이터 (이미 있음):
- ✅ `books_sales_data.json` - 메인 대시보드 데이터
- ✅ `order_status_summary.json` - 주문 상태 요약
- ✅ `sales_by_status.json` - 상태별 판매
- ✅ `order_status_distribution.json` - 상태별 분포
- ✅ `latest_order_status.json` - 최신 주문 상태

### 추가 차트 데이터:
- 📊 `price_category_sales.json` - TreeMap용 (가격대별 분석)
- 📊 `order_status_flow.json` - Sankey용 (주문 흐름)
- 📊 `price_range_sales.json` - Donut Chart용 (가격 분포)
- 📊 `page_range_sales.json` - Donut Chart용 (페이지 분포)
- 📊 `monthly_sales.json` - Line Chart용 (시계열)
- 📊 `top_bestsellers.json` - Horizontal Bar용 (순위)

---

## 🎨 차트 컴포넌트 사용 예시

### Donut Chart
```jsx
import DonutChart from './components/DonutChart';

<DonutChart 
  data={latestOrderStatus} 
  title="Order Status Distribution"
  valueKey="order_count"
  labelKey="status_value"
/>
```

### TreeMap
```jsx
import TreeMap from './components/TreeMap';

<TreeMap 
  data={priceCategorySales} 
  title="Sales by Price Category"
  valueKey="total_revenue"
  labelKey="category_name"
/>
```

### Sankey Diagram
```jsx
import SankeyDiagram from './components/SankeyDiagram';

<SankeyDiagram 
  data={orderStatusFlow} 
  title="Order Status Flow"
/>
```

---

## 💡 팁

1. **데이터 업데이트**: SQL Server에서 새 데이터를 추출한 후 `convert_all_data.py`만 실행하면 됩니다.

2. **선택적 변환**: 특정 파일만 변환하고 싶다면 해당 TSV 파일만 `public/data/`에 두면 됩니다.

3. **에러 처리**: 파일이 없어도 스크립트는 계속 실행되며 해당 파일만 스킵합니다.

4. **차트 추가**: 새로운 차트가 필요하면:
   - SQL 쿼리 작성 → TSV 저장
   - `convert_all_data.py`에 파일 정의 추가
   - 차트 컴포넌트 생성
   - `page.js`에서 import & 사용

---

## 📋 체크리스트

- [ ] `extract_chart_data.sql` 쿼리 실행
- [ ] 6개 TSV 파일 저장 완료
- [ ] `python scripts/convert_all_data.py` 실행
- [ ] JSON 파일 생성 확인
- [ ] 대시보드에 차트 추가
- [ ] `npm run dev`로 확인

---

## 🎯 다음 단계

1. SQL Server에서 `extract_chart_data.sql` 실행
2. 결과를 위 표의 파일명으로 저장
3. `convert_all_data.py` 실행
4. `page.js`에서 새 차트 컴포넌트 import & 사용

Happy Visualizing! 📊✨
