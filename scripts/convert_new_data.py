import json

def parse_tsv_to_json(input_file, output_file):
    """Parse TSV file and convert to JSON"""
    with open(input_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    # Get headers
    headers = lines[0].strip().split('\t')
    
    # Parse data
    data = []
    for line in lines[1:]:
        if line.strip():
            values = line.strip().split('\t')
            row = {}
            for i, header in enumerate(headers):
                if i < len(values):
                    # Try to convert to number if possible
                    try:
                        if '.' in values[i]:
                            row[header] = float(values[i])
                        else:
                            row[header] = int(values[i])
                    except ValueError:
                        row[header] = values[i]
            data.append(row)
    
    # Write to JSON
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f"Converted {input_file} -> {output_file} ({len(data)} rows)")

# Convert all three files
parse_tsv_to_json(
    'public/data/books_enhanced_data.txt',
    'public/data/books_enhanced_data.json'
)

parse_tsv_to_json(
    'public/data/sales_by_language.txt',
    'public/data/sales_by_language.json'
)

parse_tsv_to_json(
    'public/data/sales_by_publisher.txt',
    'public/data/sales_by_publisher.json'
)

parse_tsv_to_json(
    'public/data/customer_country_language.txt',
    'public/data/customer_country_language.json'
)

parse_tsv_to_json(
    'public/data/sales_by_country_map.txt',
    'public/data/sales_by_country_map.json'
)

parse_tsv_to_json(
    'public/data/sales_by_country_timeline.txt',
    'public/data/sales_by_country_timeline.json'
)

print("\nAll files converted successfully!")
