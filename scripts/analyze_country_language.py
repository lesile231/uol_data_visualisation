import json
import os

script_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(script_dir)

# Read the customer country language data
input_file = os.path.join(project_root, 'public', 'data', 'customer_country_language.json')
with open(input_file, 'r', encoding='utf-8') as f:
    data = json.load(f)

# Aggregate by country
country_totals = {}
for row in data:
    country = row['country_name']
    if country not in country_totals:
        country_totals[country] = 0
    country_totals[country] += row['total_books_sold']

# Get top 10 countries
top_countries = sorted(country_totals.items(), key=lambda x: x[1], reverse=True)[:10]
top_country_names = [c[0] for c in top_countries]

print("Top 10 Countries by Total Sales:")
for country, total in top_countries:
    print(f"  {country}: {total} books")

# Get top 5 languages for each top country
country_language_data = []
for country_name in top_country_names:
    country_data = [row for row in data if row['country_name'] == country_name]
    # Sort by total_books_sold
    country_data_sorted = sorted(country_data, key=lambda x: x['total_books_sold'], reverse=True)[:5]
    
    for row in country_data_sorted:
        country_language_data.append({
            'country_name': row['country_name'],
            'language_code': row['language_code'],
            'total_books_sold': row['total_books_sold']
        })

# Save to JSON
output_file = os.path.join(project_root, 'public', 'data', 'top_countries_languages.json')
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(country_language_data, f, indent=2, ensure_ascii=False)

print(f"\nSaved top countries language data: {len(country_language_data)} rows")
print(f"Output: {output_file}")
