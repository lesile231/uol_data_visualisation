import csv
import json
import os

# Get the correct path
script_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(script_dir)

input_file = os.path.join(project_root, 'public', 'data', 'books_sales_data.txt')
output_file = os.path.join(project_root, 'public', 'data', 'books_sales_data.json')

print(f"Converting {input_file} to JSON...")

# Read TSV file
data = []
with open(input_file, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f, delimiter='\t')
    
    for row in reader:
        # Convert data types
        data.append({
            'book_id': int(row['book_id']),
            'title': row['title'],
            'num_pages': int(row['num_pages']),
            'books_sold': int(row['books_sold']),
            'avg_price': round(float(row['avg_price']), 2)
        })

# Save to JSON
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print(f"✅ Converted {len(data)} books to JSON")
print(f"✅ Saved to {output_file}")

# Print statistics
if data:
    total_sales = sum(d['books_sold'] for d in data)
    avg_price = sum(d['avg_price'] for d in data) / len(data)
    avg_pages = sum(d['num_pages'] for d in data) / len(data)
    avg_sales = total_sales / len(data)
    
    max_sold = max(data, key=lambda x: x['books_sold'])
    
    print(f"\n📊 Statistics:")
    print(f"Total Books: {len(data):,}")
    print(f"Total Sales: {total_sales:,}")
    print(f"Average Price: ${avg_price:.2f}")
    print(f"Average Pages: {avg_pages:.0f}")
    print(f"Average Sales/Book: {avg_sales:.2f}")
    print(f"\n🏆 Best Seller:")
    print(f"  {max_sold['title']}")
    print(f"  Sold: {max_sold['books_sold']} copies")
    print(f"  Price: ${max_sold['avg_price']}")
