'use client';

import { useState, useEffect } from 'react';
import ScatterPlot from './ScatterPlot';
import BarLineChart from './BarLineChart';
import DualAxisBarLineChart from './DualAxisBarLineChart';
import ControlChart from './ControlChart';
import SmallMultiplesScatter from './SmallMultiplesScatter';
import ChoroplethMap from './ChoroplethMap';
import MultiLineChart from './MultiLineChart';
import HorizontalBarChart from './HorizontalBarChart';
import GroupedBarChart from './GroupedBarChart';

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [priceRangeSales, setPriceRangeSales] = useState([]);
  const [pageRangeSales, setPageRangeSales] = useState([]);
  const [sales3Months, setSales3Months] = useState([]);
  const [salesControl24, setSalesControl24] = useState([]);
  const [booksEnhanced, setBooksEnhanced] = useState([]);
  const [salesByCountryMap, setSalesByCountryMap] = useState([]);
  const [salesByCountryTimeline, setSalesByCountryTimeline] = useState([]);
  const [salesByLanguage, setSalesByLanguage] = useState([]);
  const [salesByPublisher, setSalesByPublisher] = useState([]);
  const [topCountriesLanguages, setTopCountriesLanguages] = useState([]);

  useEffect(() => {
    // Load all data files
    Promise.all([
      fetch('/data/books_sales_data.json').then(res => res.json()),
      fetch('/data/price_range_sales.json').then(res => res.json()),
      fetch('/data/page_range_sales.json').then(res => res.json()),
      fetch('/data/sales_vs_expected_3months.json').then(res => res.json()),
      fetch('/data/sales_control_24months.json').then(res => res.json()),
      fetch('/data/books_enhanced_data.json').then(res => res.json()),
      fetch('/data/sales_by_country_map.json').then(res => res.json()),
      fetch('/data/sales_by_country_timeline.json').then(res => res.json()),
      fetch('/data/sales_by_language.json').then(res => res.json()),
      fetch('/data/sales_by_publisher.json').then(res => res.json()),
      fetch('/data/top_countries_languages.json').then(res => res.json())
    ])
      .then(([books, priceRange, pageRange, sales3m, salesCtrl, booksEnh, countryMap, countryTimeline, language, publisher, topCountryLang]) => {
        setData(books);
        setPriceRangeSales(priceRange);
        setPageRangeSales(pageRange);
        setSales3Months(sales3m);
        setSalesControl24(salesCtrl);
        setBooksEnhanced(booksEnh);
        setSalesByCountryMap(countryMap);
        setSalesByCountryTimeline(countryTimeline);
        setSalesByLanguage(language);
        setSalesByPublisher(publisher);
        setTopCountriesLanguages(topCountryLang);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading data:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-800 mx-auto"></div>
          <p className="mt-4 text-gray-700 font-serif">Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-8 py-12 max-w-7xl">
        {/* Academic Header */}
        <div className="border-b-2 border-gray-800 pb-6 mb-12">
          <h1 className="text-4xl font-serif font-bold text-center mb-3 text-gray-900">
            Book Sales Data Visualisation Analysis
          </h1>
          <p className="text-center text-gray-600 text-sm font-serif">
            A Comprehensive Study of Sales Patterns, Trends, and Geographic Distribution
          </p>
        </div>

        {/* Question 1: Bar and Line Chart */}
        <section className="mb-16 bg-white border-2 border-gray-200 p-10 shadow-sm">
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-1 tracking-tight border-b-2 border-gray-300 pb-3">
            1. Current Sales Performance vs. Expectations
          </h2>
          <p className="text-sm text-gray-600 font-serif italic mb-6">
            Research Question: What are our current sales for the last three months and how does this match expectations?
          </p>
          
          <div className="w-full">
            <BarLineChart 
              data={sales3Months}
              xKey="month"
              actualKey="actualSales"
              expectedKey="expectedSales"
              revenueKey="actualRevenue"
              expectedRevenueKey="expectedRevenue"
              xLabel="Time (3 months)"
              yLabel="Books Sold"
            />
          </div>

          <div className="mt-6 bg-gray-50 p-4 border-l-4 border-blue-600">
            <h3 className="font-serif font-semibold text-gray-900 mb-2">Key Insights</h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>1. Current Sales vs. Expectations:</strong> Over the past three months, total sales reached 731 books 
                ($7,264.93), falling short of the year-over-year expectation of 1,002 books ($10,391.62). This represents 
                a 27% shortfall in volume and 30% shortfall in revenue compared to the same period last year.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>2. Monthly Performance Variance:</strong> July delivered 218 books (64.5% of expected 338), August 
                achieved 363 books (106.1% of expected 342), and September recorded 150 books (46.6% of expected 322). 
                Only August met expectations, while July and September significantly underperformed relative to 2024 benchmarks.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>3. Revenue Alignment with Volume:</strong> Revenue patterns closely mirror sales volume trends, with 
                average book prices remaining consistent at approximately $9.87-$10.37 across all three months, indicating 
                that underperformance is driven by lower sales volume rather than pricing issues.
              </p>
            </div>
          </div>
        </section>

        {/* Question 2: Control Chart */}
        <section className="mb-16 bg-white border-2 border-gray-200 p-10 shadow-sm">
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-1 tracking-tight border-b-2 border-gray-300 pb-3">
            2. Sales Variability and Control Limits Analysis
          </h2>
          <p className="text-sm text-gray-600 font-serif italic mb-6">
            Research Question: Have sales been outside of the expected range any time in the past two years?
          </p>
          <div className="flex justify-center">
            <ControlChart 
              data={salesControl24}
              xKey="month"
              actualKey="actualSales"
              expectedKey="expectedSales"
              uclKey="ucl"
              lclKey="lcl"
              xLabel="Time (24 months)"
              yLabel="Sales"
            />
          </div>
          <div className="mt-6 bg-gray-50 p-4 border-l-4 border-blue-600">
            <h3 className="font-serif font-semibold text-gray-900 mb-2">Key Insights</h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>1. Three Out-of-Control Events Detected:</strong> Over the 24-month period, sales fell below 
                the Lower Control Limit (196 books) on three occasions: October 2023 (194 books), May 2025 (197 books), 
                and September 2025 (150 books). These statistically significant deviations indicate special cause variation 
                requiring investigation beyond normal business fluctuations.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>2. Generally Stable Process with Recent Deterioration:</strong> From November 2023 through April 2025 
                (18 months), all sales remained within control limits, demonstrating a stable process averaging 300 books/month. 
                However, the recent pattern shows increasing instability with two out-of-control points in the last five months 
                (May and September 2025), suggesting emerging systemic issues.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>3. September 2025 Represents Critical Failure:</strong> The September 2025 value (150 books) is the 
                most severe outlier, falling 46 books below the lower control limit and representing a 50% drop from the 
                process average. This extreme deviation, combined with the May 2025 near-miss, signals an urgent need to 
                identify and address root causes affecting recent sales performance.
              </p>
            </div>
          </div>
        </section>

        {/* Question 3: Scatter Plot */}
        <section className="mb-16 bg-white border-2 border-gray-200 p-10 shadow-sm">
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-1 tracking-tight border-b-2 border-gray-300 pb-3">
            3. Correlation Analysis: Price and Page Count vs. Sales
          </h2>
          <p className="text-sm text-gray-600 font-serif italic mb-6">
            Research Question: How do the cost of the book and the number of pages affect the number of books sold?
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className="text-base font-serif font-semibold text-gray-900 mb-4">Price vs Sales</h3>
              <ScatterPlot 
                data={data}
                xKey="avg_price"
                yKey="books_sold"
                xLabel="Price ($)"
                yLabel="Books Sold"
                color="#3b82f6"
              />
            </div>
            <div>
              <h3 className="text-base font-serif font-semibold text-gray-900 mb-4">Pages vs Sales</h3>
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

          {/* Key Insights */}
          <div className="mt-6 bg-gray-50 p-4 border-l-4 border-blue-600">
            <h3 className="font-serif font-semibold text-gray-900 mb-2">Key Insights</h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>1. Optimal Pricing: Medium Price Range Maximizes Per-Title Sales:</strong> Analysis of 7,290 books 
                reveals that medium-priced books ($10-$15) achieve the highest average sales per title at 1.61 copies, 
                outperforming both low-priced books (under $10, averaging 1.51 copies) and high-priced books (over $15, 
                averaging only 1.26 copies). This inverted-U relationship suggests that while high prices deter purchases, 
                extremely low prices may signal lower quality or reduce perceived value. The medium price range represents 
                the optimal balance between affordability and perceived quality, maximizing sales performance.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>2. Page Count is Neutral: Length Does Not Influence Sales:</strong> Unlike price, page count shows 
                virtually no impact on sales performance. Short books (under 200 pages), medium-length books (200-400 pages), 
                and long books (over 400 pages) all achieve nearly identical average sales per title (1.48-1.51 copies). 
                This uniform distribution across 7,241 books indicates that customers make purchasing decisions independent 
                of book length, suggesting that content quality, subject matter, and other factors far outweigh concerns 
                about reading time or book thickness.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>3. Strategic Pricing Trumps Physical Attributes:</strong> The stark contrast between price sensitivity 
                and page count neutrality reveals that pricing strategy is the primary controllable factor affecting sales 
                performance. With a 28% sales advantage for medium-priced books over high-priced ones (1.61 vs 1.26 copies 
                per title), optimising price points within the $10-$15 range should be prioritised over concerns about book 
                length. This insight is critical for publishers and retailers: focus resources on competitive pricing strategies 
                rather than adjusting book length to influence sales, as the latter shows no measurable impact on customer 
                purchasing behaviour.
              </p>
            </div>
          </div>
        </section>

        {/* Question 4: Small Multiples */}
        <section className="mb-16 bg-white border-2 border-gray-200 p-10 shadow-sm">
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-1 tracking-tight border-b-2 border-gray-300 pb-3">
            4. Multivariate Analysis of Sales Determinants
          </h2>
          <p className="text-sm text-gray-600 font-serif italic mb-6">
            Research Question: What are the factors that affect the total sales of a book?
          </p>
          <div className="flex justify-center">
            <SmallMultiplesScatter 
              data={booksEnhanced} 
              languageData={salesByLanguage}
              publisherData={salesByPublisher}
            />
          </div>
          <div className="mt-6 bg-gray-50 p-4 border-l-4 border-blue-600">
            <h3 className="font-serif font-semibold text-gray-900 mb-2">Key Insights</h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>1. Publication Year Shows Concentrated Modern Sales:</strong> The scatter plot reveals that 
                books published from approximately 1950-2025 dominate sales activity, with most data points clustered 
                in recent decades. Sales range from 1-6 copies per title across all publication years, with no clear 
                linear trend. This suggests that publication recency alone does not predict sales success—both classic 
                and contemporary titles achieve similar per-book sales volumes. The wide temporal spread indicates the 
                catalog includes both backlist classics and new releases, with sales driven more by content quality and 
                marketing than publication date.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>2. Author Count Shows Minimal Impact on Sales:</strong> The vast majority of books are 
                single-authored, with sales ranging from 1-6 copies regardless of author count. Multi-author books 
                (2-6 authors) appear less frequently in the dataset and show no systematic sales advantage over 
                single-author works. The scatter plot's flat trend line confirms that authorship structure has virtually 
                no predictive power for sales performance. This indicates that readers prioritize content, genre, and 
                marketing over whether a book has one or multiple authors.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>3. English Dominates with 82% Market Share:</strong> English-language books account for 8,700 
                of approximately 10,600 total sales (82%), establishing overwhelming market dominance. When including 
                English variants (United States English: 1,350 books, British English: 220 books), English-language 
                content represents over 97% of all sales. Non-English languages show minimal market presence: Spanish 
                (222 books, 2.1%), French (160 books, 1.5%), and German (95 books, 0.9%) trail far behind. This extreme 
                concentration reveals that the market is heavily English-centric, with limited penetration of international 
                language content despite offering 22 different languages.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>4. Publisher Performance Shows Narrow Range:</strong> The top 10 publishers demonstrate remarkably 
                similar sales volumes, ranging from just 4-6 books sold per publisher. Penguin Book Limited leads with 6 
                books, followed by Usborne Books (5 books), while eight publishers tie at 4 books each (Cold Spring Press, 
                Ediciones Glenat Espana, Editorial Diana, Hachette Audio, Knopf Doubleday, Live Oak Media, Readers Digest, 
                and Vintage Books). This tight clustering suggests that in this dataset, publisher brand does not create 
                significant sales differentiation—all top publishers achieve similar modest volumes, indicating either a 
                niche market or that other factors (genre, author, marketing) outweigh publisher reputation.
              </p>
            </div>
          </div>
        </section>

        {/* Question 5: Geographic Analysis */}
        <section className="mb-16 bg-white border-2 border-gray-200 p-10 shadow-sm">
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-1 tracking-tight border-b-2 border-gray-300 pb-3">
            5. Geographic Distribution and Temporal Trends
          </h2>
          <p className="text-sm text-gray-600 font-serif italic mb-6">
            Research Question: What geographical areas have the most sales and what are the trends for different countries?
          </p>
          
          {/* Part 1: Choropleth Map */}
          <div className="mb-8">
            <h3 className="text-base font-serif font-semibold text-gray-900 mb-4">
              Part 1: Sales Distribution by Country
            </h3>
            <div className="flex justify-center">
              <ChoroplethMap data={salesByCountryMap} />
            </div>
          </div>

          {/* Part 2: Multi-Line Chart */}
          <div className="mb-8">
            <h3 className="text-base font-serif font-semibold text-gray-900 mb-4">
              Part 2: Sales Trends Over Time by Country
            </h3>
            <div className="flex justify-center">
              <MultiLineChart 
                data={salesByCountryTimeline}
                countries={['China', 'Indonesia', 'Russia', 'Philippines', 'Brazil']}
              />
            </div>
          </div>

          <div className="mt-6 bg-gray-50 p-4 border-l-4 border-blue-600">
            <h3 className="font-serif font-semibold text-gray-900 mb-2">Key Insights</h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>1. Asian Markets Dominate with 60% Global Share:</strong> Geographic analysis of 109 countries 
                reveals that Asian markets account for the majority of book sales. China leads with 12,085 books (21% of 
                global sales), followed by Indonesia (9,120 books, 16%) and Russia (4,389 books, 8%). The top 5 countries 
                (China, Indonesia, Russia, Philippines, Brazil) collectively represent 32,580 books (57% of total sales), 
                with Asian countries (China, Indonesia, Philippines) alone accounting for 24,111 books (42%). This extreme 
                concentration indicates that Asia is the primary market, with China generating more sales than the next 
                three countries combined.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>2. Stable Monthly Sales Patterns Across All Markets:</strong> Time series analysis from October 2023 
                to September 2025 (24 months) reveals remarkably consistent purchasing patterns across major markets. China 
                maintains steady monthly volumes averaging 300-350 books with minimal variance (250-412 books range), while 
                Indonesia shows similar stability (200-329 books/month). Russia, Philippines, and Brazil demonstrate comparable 
                consistency with monthly fluctuations under 20%. This stability across diverse markets suggests that book 
                purchasing is driven by steady educational and professional demand rather than seasonal trends, enabling 
                reliable inventory forecasting and consistent revenue streams.
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>3. No Significant Growth Trends in Top Markets:</strong> Despite 24 months of data, the top 5 
                countries show flat or slightly declining trends rather than growth. China's trend indicator shows stability 
                (→), while most other markets remain flat. This plateau suggests market saturation in established regions, 
                indicating that future growth requires either market expansion into lower-ranked countries or increased 
                penetration in existing markets through new product offerings or marketing strategies. The absence of 
                seasonal peaks also suggests limited opportunity for promotional campaigns tied to specific periods.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

