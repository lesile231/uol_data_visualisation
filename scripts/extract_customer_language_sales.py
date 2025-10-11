import sqlite3
import json
import os

# Get the script directory
script_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(script_dir)

# Connect to database
db_path = os.path.join(project_root, 'database.db')
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Query to get customer country and language sales
query = """
SELECT 
    c.country_name,
    l.language_name,
    COUNT(DISTINCT ol.book_id) as num_books,
    SUM(ol.quantity) as total_books_sold
FROM order_line ol
JOIN cust_order co ON ol.order_id = co.order_id
JOIN customer c ON co.customer_id = c.customer_id
JOIN book b ON ol.book_id = b.book_id
JOIN book_language bl ON b.book_id = bl.book_id
JOIN language l ON bl.language_id = l.language_id
GROUP BY c.country_name, l.language_name
ORDER BY c.country_name, total_books_sold DESC
"""

cursor.execute(query)
results = cursor.fetchall()

# Convert to list of dictionaries
data = []
for row in results:
    data.append({
        'country_name': row[0],
        'language_name': row[1],
        'num_books': row[2],
        'total_books_sold': row[3]
    })

# Write to JSON file
output_file = os.path.join(project_root, 'public', 'data', 'customer_language_sales.json')
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print(f"Extracted {len(data)} country-language combinations")
print(f"Output: {output_file}")

# Also create a summary by country
query_country = """
SELECT 
    c.country_name,
    COUNT(DISTINCT co.customer_id) as num_customers,
    COUNT(DISTINCT ol.book_id) as num_books,
    SUM(ol.quantity) as total_books_sold
FROM order_line ol
JOIN cust_order co ON ol.order_id = co.order_id
JOIN customer c ON co.customer_id = c.customer_id
GROUP BY c.country_name
ORDER BY total_books_sold DESC
"""

cursor.execute(query_country)
results = cursor.fetchall()

country_data = []
for row in results:
    country_data.append({
        'country_name': row[0],
        'num_customers': row[1],
        'num_books': row[2],
        'total_books_sold': row[3]
    })

output_file_country = os.path.join(project_root, 'public', 'data', 'sales_by_customer_country.json')
with open(output_file_country, 'w', encoding='utf-8') as f:
    json.dump(country_data, f, indent=2, ensure_ascii=False)

print(f"Extracted {len(country_data)} countries")
print(f"Output: {output_file_country}")

conn.close()
