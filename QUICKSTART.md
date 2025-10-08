# Quick Start Guide

## ✅ Setup Complete!

Your data visualization dashboard is ready to run. All components have been created and the data has been processed.

## 🚀 Run the Dashboard

Open a terminal in the project directory and run:

```bash
npm run dev
```

Then open your browser to: **http://localhost:3000**

## 📊 What You'll See

The dashboard displays:

### Main Visualizations
1. **Price vs Books Sold** (Scatter Plot) - Blue dots showing price impact
2. **Pages vs Books Sold** (Scatter Plot) - Green dots showing page count impact
3. **Top 10 Best Sellers** (Bar Chart) - Purple bars
4. **Sales by Price Range** (Bar Chart) - Orange bars

### Statistics Cards
- 📚 Total Books: 5,711
- 📈 Total Sales: ~8,000
- 💰 Average Price: $12.50
- 📄 Average Pages: 336
- 🎯 Average Sales per Book: 1.4

### Interactive Features
- **Filters Panel**: Click "Show" to expand filters
  - Adjust price range ($0-$25)
  - Adjust page range (0-2000)
  - Set minimum sales threshold
- **Hover Effects**: Hover over data points to see details
- **Responsive Design**: Works on desktop and mobile

### Key Insights Section
Three insight cards showing:
- How price affects sales
- How page count affects sales
- Optimal price and page range for best sellers

## 🔧 Troubleshooting

If you encounter issues:

1. **Port already in use**: 
   - Stop other Next.js apps
   - Or use: `npm run dev -- -p 3001`

2. **Data not loading**:
   - Check that `public/data/books_sales_data.json` exists
   - Re-run: `python scripts/process_data.py`

3. **Module errors**:
   - Run: `npm install`
   - Delete `node_modules` and `.next`, then reinstall

## 📝 Data Source

The dashboard uses data extracted from SQL files in `public/sql/`:
- Book information from `05_sqlserver_populate_book.sql`
- Simulated sales data (since order_line uses dynamic SQL)

## 🎨 Customization

### Change Colors
Edit the `color` prop in `Dashboard.js`:
- Line 88: ScatterPlot color (Price vs Sales)
- Line 100: ScatterPlot color (Pages vs Sales)
- Line 112: BarChart color (Top Sellers)
- Line 122: BarChart color (Price Distribution)

### Adjust Filters
Edit `Filters.js` to change default ranges:
- Line 21-25: Default filter values

### Modify Insights
Edit `Dashboard.js` functions:
- `getPriceInsight()` (line 185)
- `getPageInsight()` (line 207)
- `getOptimalRange()` (line 229)

## 📚 Learn More

- Next.js Documentation: https://nextjs.org/docs
- React Documentation: https://react.dev
- Tailwind CSS: https://tailwindcss.com

## 🎯 Research Question

This dashboard answers:
**"How do the cost of the book and the number of pages affect the number of books sold?"**

Explore the visualizations and insights to discover patterns in the data!
