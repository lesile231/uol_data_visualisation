import json
import os

# Get the script directory
script_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(script_dir)

# Read the TSV file
input_file = os.path.join(project_root, 'public', 'data', 'books_sales_data.txt')
output_file = os.path.join(project_root, 'public', 'data', 'books_sales_data.json')

with open(input_file, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Skip header and parse data
books = []
for line in lines[1:]:  # Skip header
    parts = line.strip().split('\t')
    if len(parts) >= 5:
        book = {
            'book_id': int(parts[0]),
            'title': parts[1],
            'num_pages': int(parts[2]) if parts[2] != '0' else 0,
            'avg_price': float(parts[3]),
            'books_sold': int(parts[4])
        }
        books.append(book)

# Write to JSON file
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(books, f, indent=2, ensure_ascii=False)

print(f"Converted {len(books)} books to JSON")
print(f"Output: {output_file}")
