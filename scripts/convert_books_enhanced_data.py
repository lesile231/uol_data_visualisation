import json
import os

# Get the script directory
script_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(script_dir)

# Read the TSV file
input_file = os.path.join(project_root, 'public', 'data', 'books_enhanced_data.txt')
output_file = os.path.join(project_root, 'public', 'data', 'books_enhanced_data.json')

with open(input_file, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Skip header and parse data
books = []
for line in lines[1:]:  # Skip header
    parts = line.strip().split('\t')
    if len(parts) >= 7:
        try:
            book = {
                'book_id': int(parts[0]),
                'title': parts[1],
                'avg_price': float(parts[2]),
                'num_pages': int(parts[3]) if parts[3] else 0,
                'publication_year': int(parts[4]) if parts[4] else None,
                'author_count': int(parts[5]),
                'books_sold': int(parts[6])
            }
            books.append(book)
        except (ValueError, IndexError) as e:
            print(f"Skipping line due to error: {e}")
            continue

# Write to JSON file
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(books, f, indent=2, ensure_ascii=False)

print(f"Converted {len(books)} books to JSON")
print(f"Output: {output_file}")
