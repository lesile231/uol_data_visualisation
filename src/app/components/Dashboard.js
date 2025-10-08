'use client';

import { useState, useEffect } from 'react';
import ScatterPlot from './ScatterPlot';
import BoxPlot from './BoxPlot';
import Statistics from './Statistics';
import DonutChart from './DonutChart';
import HorizontalBarChart from './HorizontalBarChart';

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [priceRangeSales, setPriceRangeSales] = useState([]);
  const [pageRangeSales, setPageRangeSales] = useState([]);

  useEffect(() => {
    // Load all data files
    Promise.all([
      fetch('/data/books_sales_data.json').then(res => res.json()),
      fetch('/data/price_range_sales.json').then(res => res.json()),
      fetch('/data/page_range_sales.json').then(res => res.json())
    ])
      .then(([books, priceRange, pageRange]) => {
        setData(books);
        setPriceRangeSales(priceRange);
        setPageRangeSales(pageRange);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading data:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-8 py-12 max-w-7xl">
        {/* Header */}
        <header className="mb-12 pb-8 border-b-2 border-gray-900">
          <h1 className="text-3xl font-serif font-bold text-gray-900 mb-3 tracking-tight">
            Book Sales Analysis: An Empirical Study
          </h1>
          <p className="text-base text-gray-700 font-light leading-relaxed">
            Research Question: How do the cost of the book and the number of pages affect the number of books sold?
          </p>
        </header>

        {/* Statistics Overview */}
        <Statistics data={data} />

        {/* Visualizations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Box Plot: Price vs Sales */}
          <div className="bg-white border border-gray-300 p-8">
            <h2 className="text-lg font-serif font-semibold text-gray-900 mb-6 tracking-tight">
              Figure 1. Sales Distribution by Price Range
            </h2>
            <BoxPlot 
              data={data}
              xKey="avg_price"
              yKey="books_sold"
              xLabel="Price Range ($)"
              yLabel="Books Sold"
            />
            <p className="text-xs text-gray-600 mt-3 italic">
              Note: Similar median values across price ranges indicate price has minimal impact on sales
            </p>
          </div>

          {/* Scatter Plot: Pages vs Sales */}
          <div className="bg-white border border-gray-300 p-8">
            <h2 className="text-lg font-serif font-semibold text-gray-900 mb-6 tracking-tight">
              Figure 2. Number of Pages vs Books Sold
            </h2>
            <ScatterPlot 
              data={data}
              xKey="num_pages"
              yKey="books_sold"
              xLabel="Number of Pages"
              yLabel="Books Sold"
              color="#10b981"
            />
          </div>
        </div>

        {/* Distribution Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <DonutChart 
            data={priceRangeSales}
            title="Figure 3. Sales Distribution by Price Range"
            valueKey="total_sold"
            labelKey="price_range"
          />
          
          <HorizontalBarChart 
            data={pageRangeSales}
            title="Figure 4. Sales Volume by Page Count"
            valueKey="total_sold"
            labelKey="page_range"
            color="#10b981"
          />
        </div>

        {/* Insights */}
        <div className="mt-12 bg-gray-50 border border-gray-300 p-8">
          <h2 className="text-lg font-serif font-semibold text-gray-900 mb-6 tracking-tight">
            Key Findings
          </h2>
          <div className="space-y-6">
            <div className="border-l-4 border-gray-900 pl-6">
              <h3 className="font-serif font-semibold text-gray-900 mb-2">1. Price Has Minimal Impact on Sales Volume</h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                Analysis reveals that book price shows little correlation with sales volume. Books across all price ranges 
                ($5-$20) demonstrate remarkably similar sales figures (3,457-3,595 units), suggesting that price is not 
                a primary determinant of purchase decisions. The uniform distribution indicates that readers are willing 
                to pay varying amounts regardless of price point.
              </p>
            </div>
            <div className="border-l-4 border-gray-900 pl-6">
              <h3 className="font-serif font-semibold text-gray-900 mb-2">2. Page Count Significantly Influences Sales</h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                In contrast to price, page count demonstrates a strong positive correlation with sales. Books in the 
                300-500 page range achieve the highest sales (4,929 units), representing 35% of total sales. This is 
                followed by 200-300 pages (3,300 units, 23%). Shorter books (under 100 pages) show significantly lower 
                sales (1,359 units, 10%), suggesting readers prefer substantial content over brief works.
              </p>
            </div>
            <div className="border-l-4 border-gray-900 pl-6">
              <h3 className="font-serif font-semibold text-gray-900 mb-2">3. Optimal Publishing Strategy</h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                The data suggests publishers should prioritize content length over pricing strategy. Books with 200-500 pages 
                capture 58% of total sales, indicating this range as the "sweet spot" for reader engagement. Meanwhile, 
                pricing flexibility exists across the $5-$20 range without significantly impacting sales volume, allowing 
                publishers to optimize for profit margins rather than volume-based pricing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

