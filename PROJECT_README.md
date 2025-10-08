# Book Sales Analysis Dashboard

## Overview
This interactive data visualization dashboard analyzes the relationship between book characteristics (price and page count) and sales performance based on SQL data from the `public/sql` directory.

## Research Question
**"How do the cost of the book and the number of pages affect the number of books sold?"**

## Features

### 📊 Visualizations
1. **Scatter Plot: Price vs Books Sold** - Shows correlation between book price and sales volume
2. **Scatter Plot: Pages vs Books Sold** - Displays relationship between page count and sales
3. **Bar Chart: Top 10 Best Selling Books** - Highlights the most popular books
4. **Bar Chart: Sales by Price Range** - Groups sales data by price brackets

### 📈 Statistics Dashboard
- Total Books
- Total Sales
- Average Price
- Average Pages
- Average Sales per Book

### 🔍 Interactive Filters
- Price Range slider
- Page Count Range slider
- Minimum Sales threshold

### 💡 Key Insights
The dashboard automatically generates insights about:
- Price impact on sales
- Page count impact on sales
- Optimal price and page range for best-selling books

## Project Structure

```
uol-data-visualisation/
├── public/
│   ├── sql/                          # SQL data files
│   │   ├── 01_sqlserver_create.sql   # Database schema
│   │   ├── 05_sqlserver_populate_book.sql  # Book data
│   │   └── ...
│   └── data/
│       └── books_sales_data.json     # Processed data for visualization
├── scripts/
│   └── process_data.py               # Python script to extract and process SQL data
├── src/
│   └── app/
│       ├── components/
│       │   ├── Dashboard.js          # Main dashboard component
│       │   ├── ScatterPlot.js        # Scatter plot visualization
│       │   ├── BarChart.js           # Bar chart visualization
│       │   ├── Statistics.js         # Statistics cards
│       │   └── Filters.js            # Filter controls
│       └── page.js                   # Main page
└── package.json
```

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Process SQL Data
Generate the visualization data from SQL files:
```bash
python scripts/process_data.py
```

This will:
- Parse book data from `05_sqlserver_populate_book.sql`
- Generate sample sales data (simulating order_line data)
- Create `public/data/books_sales_data.json`

### 3. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Data Processing

The `process_data.py` script:
1. Extracts book information (book_id, title, num_pages) from SQL INSERT statements
2. Generates simulated sales data with random prices and quantities
3. Aggregates data to show:
   - Average price per book
   - Total books sold per title
   - Number of pages

### Data Schema
```json
{
  "book_id": 1,
  "title": "Book Title",
  "num_pages": 276,
  "avg_price": 12.50,
  "books_sold": 3
}
```

## Technologies Used

- **Frontend Framework**: Next.js 15 with React 19
- **Styling**: Tailwind CSS 4
- **Data Processing**: Python 3
- **Visualizations**: Custom SVG-based charts (no external charting library dependencies)

## Key Findings

The dashboard enables users to discover:

1. **Price Sensitivity**: Whether lower or higher-priced books sell better
2. **Length Preference**: If readers prefer shorter or longer books
3. **Sweet Spot**: The optimal combination of price and page count for maximizing sales

## Customization

### Modify Data Processing
Edit `scripts/process_data.py` to:
- Parse actual order_line data instead of simulated data
- Adjust price ranges or sales distribution
- Add additional book attributes

### Customize Visualizations
Edit component files in `src/app/components/`:
- Change colors in each component's `color` prop
- Adjust chart dimensions in SVG viewBox
- Modify filter ranges in `Filters.js`

### Add New Visualizations
Create new components following the pattern of `ScatterPlot.js` or `BarChart.js`

## Future Enhancements

Potential improvements:
- [ ] Connect to actual SQL database instead of parsing files
- [ ] Add more visualization types (heatmaps, line charts)
- [ ] Export data and charts as PDF/PNG
- [ ] Add date range filters for temporal analysis
- [ ] Include author and publisher analysis
- [ ] Add correlation coefficient calculations
- [ ] Implement data table view with sorting

## License

This project is for educational purposes.
