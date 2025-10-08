import json
import os

# Get the correct path
script_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(script_dir)
data_file = os.path.join(project_root, 'public', 'data', 'books_sales_data.json')

# Load the data
with open(data_file, 'r', encoding='utf-8') as f:
    data = json.load(f)

print(f"Total books in JSON: {len(data)}")

# Check default filter ranges
default_filters = {
    'priceRange': [0, 25],
    'pageRange': [0, 2000],
    'minSales': 0
}

# Apply filters
filtered = [
    book for book in data
    if (book['avg_price'] >= default_filters['priceRange'][0] and
        book['avg_price'] <= default_filters['priceRange'][1] and
        book['num_pages'] >= default_filters['pageRange'][0] and
        book['num_pages'] <= default_filters['pageRange'][1] and
        book['books_sold'] >= default_filters['minSales'])
]

print(f"Books after default filters: {len(filtered)}")
print(f"Books filtered out: {len(data) - len(filtered)}")

# Find books that don't pass the filter
excluded_books = [
    book for book in data
    if not (book['avg_price'] >= default_filters['priceRange'][0] and
            book['avg_price'] <= default_filters['priceRange'][1] and
            book['num_pages'] >= default_filters['pageRange'][0] and
            book['num_pages'] <= default_filters['pageRange'][1] and
            book['books_sold'] >= default_filters['minSales'])
]

print(f"\n=== Books excluded by filters ===")
print(f"Total excluded: {len(excluded_books)}\n")

# Analyze why they're excluded
price_issues = [b for b in excluded_books if b['avg_price'] < 0 or b['avg_price'] > 25]
page_issues = [b for b in excluded_books if b['num_pages'] < 0 or b['num_pages'] > 2000]
sales_issues = [b for b in excluded_books if b['books_sold'] < 0]

print(f"Price out of range (< $0 or > $25): {len(price_issues)}")
if price_issues:
    for book in price_issues[:5]:
        print(f"  - {book['title']}: ${book['avg_price']}")

print(f"\nPages out of range (< 0 or > 2000): {len(page_issues)}")
if page_issues:
    for book in page_issues[:10]:
        print(f"  - {book['title']}: {book['num_pages']} pages")

print(f"\nSales < 0: {len(sales_issues)}")

# Check for max values
max_price = max(data, key=lambda x: x['avg_price'])
max_pages = max(data, key=lambda x: x['num_pages'])
max_sales = max(data, key=lambda x: x['books_sold'])

print(f"\n=== Data ranges ===")
print(f"Max price: ${max_price['avg_price']} - {max_price['title']}")
print(f"Max pages: {max_pages['num_pages']} - {max_pages['title']}")
print(f"Max sales: {max_sales['books_sold']} - {max_sales['title']}")

# Min values
min_price = min(data, key=lambda x: x['avg_price'])
min_pages = min(data, key=lambda x: x['num_pages'])

print(f"\nMin price: ${min_price['avg_price']} - {min_price['title']}")
print(f"Min pages: {min_pages['num_pages']} - {min_pages['title']}")
