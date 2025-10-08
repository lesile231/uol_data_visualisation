import csv
import json
import os
from pathlib import Path

# 프로젝트 경로 설정
script_dir = Path(__file__).parent
project_root = script_dir.parent
data_dir = project_root / 'public' / 'data'

# 변환할 파일 목록 (TSV 파일명 -> JSON 파일명)
conversions = {
    'books_sales_data.txt': {
        'output': 'books_sales_data.json',
        'description': '배송 완료된 책별 판매 데이터',
        'columns': {
            'book_id': int,
            'title': str,
            'num_pages': int,
            'books_sold': int,
            'avg_price': float
        }
    },
    'order_status_summary.txt': {
        'output': 'order_status_summary.json',
        'description': '주문 상태 요약',
        'columns': {
            'status_id': int,
            'status_value': str,
            'order_count': int
        }
    },
    'sales_by_status.txt': {
        'output': 'sales_by_status.json',
        'description': '주문 상태별 판매 집계',
        'columns': {
            'status_value': str,
            'total_orders': int,
            'total_items': int,
            'total_revenue': float
        }
    },
    'order_status_distribution.txt': {
        'output': 'order_status_distribution.json',
        'description': '주문 상태별 분포',
        'columns': {
            'status_value': str,
            'order_count': int,
            'percentage': float
        }
    },
    'latest_order_status.txt': {
        'output': 'latest_order_status.json',
        'description': '최신 주문 상태',
        'columns': {
            'status_value': str,
            'order_count': int
        }
    },
    'price_category_sales.txt': {
        'output': 'price_category_sales.json',
        'description': '가격대별 판매 분석 (TreeMap용)',
        'columns': {
            'category_name': str,
            'book_count': int,
            'total_quantity': int,
            'total_revenue': float,
            'avg_price': float
        }
    },
    'order_status_flow.txt': {
        'output': 'order_status_flow.json',
        'description': '주문 상태 전환 흐름',
        'columns': {
            'from_status': str,
            'to_status': str,
            'flow_count': int
        }
    },
    'price_range_sales.txt': {
        'output': 'price_range_sales.json',
        'description': '가격대별 판매 분포',
        'columns': {
            'price_range': str,
            'book_count': int,
            'total_sold': int,
            'total_revenue': float
        }
    },
    'page_range_sales.txt': {
        'output': 'page_range_sales.json',
        'description': '페이지 수 범위별 판매',
        'columns': {
            'page_range': str,
            'book_count': int,
            'total_sold': int,
            'avg_pages': int
        }
    },
    'monthly_sales.txt': {
        'output': 'monthly_sales.json',
        'description': '월별 판매 추이',
        'columns': {
            'year': int,
            'month': int,
            'order_count': int,
            'total_quantity': int,
            'total_revenue': float
        }
    },
    'top_bestsellers.txt': {
        'output': 'top_bestsellers.json',
        'description': 'Top 10 베스트셀러',
        'columns': {
            'title': str,
            'books_sold': int,
            'avg_price': float,
            'total_revenue': float
        }
    }
}

def convert_value(value, data_type):
    """값을 지정된 타입으로 변환"""
    if value is None or value == '':
        return None
    
    try:
        if data_type == int:
            return int(float(value))  # 소수점이 있는 경우도 처리
        elif data_type == float:
            return round(float(value), 2)
        else:
            return str(value)
    except (ValueError, TypeError):
        return value

def convert_tsv_to_json(tsv_file, json_file, columns, description):
    """TSV 파일을 JSON으로 변환"""
    input_path = data_dir / tsv_file
    output_path = data_dir / json_file
    
    # 파일이 존재하지 않으면 스킵
    if not input_path.exists():
        print(f"⏭️  {tsv_file} 파일이 없습니다. 스킵...")
        return None
    
    print(f"\n📄 {description}")
    print(f"   입력: {tsv_file}")
    
    # TSV 읽기
    data = []
    with open(input_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f, delimiter='\t')
        
        for row in reader:
            converted_row = {}
            for col_name, col_type in columns.items():
                if col_name in row:
                    converted_row[col_name] = convert_value(row[col_name], col_type)
            data.append(converted_row)
    
    # JSON 저장
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f"   출력: {json_file}")
    print(f"   ✅ {len(data):,}개 레코드 변환 완료")
    
    return data

def main():
    print("=" * 60)
    print("📊 TSV → JSON 일괄 변환 스크립트")
    print("=" * 60)
    
    results = {}
    
    # 모든 파일 변환
    for tsv_file, config in conversions.items():
        data = convert_tsv_to_json(
            tsv_file,
            config['output'],
            config['columns'],
            config['description']
        )
        
        if data is not None:
            results[config['description']] = len(data)
    
    # 결과 요약
    print("\n" + "=" * 60)
    print("📊 변환 결과 요약")
    print("=" * 60)
    
    for desc, count in results.items():
        print(f"✅ {desc}: {count:,}개")
    
    # books_sales_data 통계 (메인 데이터)
    books_file = data_dir / 'books_sales_data.json'
    if books_file.exists():
        with open(books_file, 'r', encoding='utf-8') as f:
            books_data = json.load(f)
        
        if books_data:
            total_sales = sum(d['books_sold'] for d in books_data)
            avg_price = sum(d['avg_price'] for d in books_data) / len(books_data)
            max_sold = max(books_data, key=lambda x: x['books_sold'])
            
            print("\n" + "=" * 60)
            print("📚 책 판매 데이터 통계")
            print("=" * 60)
            print(f"총 책 수: {len(books_data):,}권")
            print(f"총 판매량: {total_sales:,}권")
            print(f"평균 가격: ${avg_price:.2f}")
            print(f"\n🏆 베스트셀러:")
            print(f"   제목: {max_sold['title']}")
            print(f"   판매량: {max_sold['books_sold']}권")
            print(f"   가격: ${max_sold['avg_price']}")
    
    print("\n" + "=" * 60)
    print("✨ 변환 완료!")
    print("=" * 60)

if __name__ == '__main__':
    main()
