'use client';

export default function Statistics({ data }) {
  if (!data || data.length === 0) {
    return null;
  }

  const totalBooks = data.length;
  const totalSales = data.reduce((sum, book) => sum + book.books_sold, 0);
  const avgPrice = data.reduce((sum, book) => sum + book.avg_price, 0) / data.length;
  const avgPages = data.reduce((sum, book) => sum + book.num_pages, 0) / data.length;
  const avgSales = totalSales / data.length;
  
  const stats = [
    {
      label: 'Total Books',
      value: totalBooks.toLocaleString(),
      unit: 'n'
    },
    {
      label: 'Total Sales',
      value: totalSales.toLocaleString(),
      unit: 'units'
    },
    {
      label: 'Avg Price',
      value: `$${avgPrice.toFixed(2)}`,
      unit: 'USD'
    },
    {
      label: 'Avg Pages',
      value: Math.round(avgPages).toLocaleString(),
      unit: 'pages'
    },
    {
      label: 'Avg Sales/Book',
      value: avgSales.toFixed(1),
      unit: 'units'
    }
  ];

  return (
    <div className="mb-12">
      <h2 className="text-lg font-serif font-semibold text-gray-900 mb-6 tracking-tight">
        Descriptive Statistics
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((stat, index) => (
          <div 
            key={index}
            className="bg-white border border-gray-300 p-5"
          >
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
              {stat.label}
            </div>
            <div className="text-2xl font-serif font-bold text-gray-900 mb-1">
              {stat.value}
            </div>
            <div className="text-xs text-gray-500">
              {stat.unit}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
