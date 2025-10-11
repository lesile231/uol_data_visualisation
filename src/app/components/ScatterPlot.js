'use client';

import { useMemo } from 'react';

export default function ScatterPlot({ data, xKey, yKey, xLabel, yLabel, color = '#3b82f6' }) {
  const { points, xScale, yScale, xTicks, yTicks, trendLine, coloredPoints } = useMemo(() => {
    if (!data || data.length === 0) {
      return { points: [], xScale: () => 0, yScale: () => 0, xTicks: [], yTicks: [], trendLine: null, coloredPoints: [] };
    }

    const width = 600;
    const height = 400;
    const padding = { top: 20, right: 20, bottom: 60, left: 60 };

    const xValues = data.map(d => d[xKey]);
    const yValues = data.map(d => d[yKey]);

    const xMin = Math.min(...xValues);
    const xMax = Math.max(...xValues);
    const yMin = Math.min(...yValues);
    const yMax = Math.max(...yValues);

    const xRange = xMax - xMin || 1;
    const yRange = yMax - yMin || 1;

    const xScale = (value) => 
      padding.left + ((value - xMin) / xRange) * (width - padding.left - padding.right);
    
    const yScale = (value) => 
      height - padding.bottom - ((value - yMin) / yRange) * (height - padding.top - padding.bottom);

    // Calculate linear regression for trend line
    const n = data.length;
    const sumX = xValues.reduce((a, b) => a + b, 0);
    const sumY = yValues.reduce((a, b) => a + b, 0);
    const sumXY = data.reduce((sum, d) => sum + d[xKey] * d[yKey], 0);
    const sumX2 = xValues.reduce((sum, x) => sum + x * x, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    const trendLine = {
      x1: xScale(xMin),
      y1: yScale(slope * xMin + intercept),
      x2: xScale(xMax),
      y2: yScale(slope * xMax + intercept)
    };

    // Color code points based on price range (for price chart)
    const getPointColor = (d) => {
      if (xKey === 'avg_price') {
        if (d[xKey] < 10) return '#60a5fa'; // Light blue - Low price
        if (d[xKey] < 15) return '#f59e0b'; // Orange - Medium price
        return '#ef4444'; // Red - High price
      }
      return color;
    };

    const coloredPoints = data.map(d => ({
      x: xScale(d[xKey]),
      y: yScale(d[yKey]),
      data: d,
      color: getPointColor(d)
    }));

    // Generate ticks
    const xTicks = generateTicks(xMin, xMax, 5).map(value => ({
      value,
      x: xScale(value),
      label: value.toFixed(xKey === 'avg_price' ? 2 : 0)
    }));

    const yTicks = generateTicks(yMin, yMax, 5).map(value => ({
      value,
      y: yScale(value),
      label: value.toFixed(0)
    }));

    return { points: coloredPoints, xScale, yScale, xTicks, yTicks, width, height, padding, trendLine, coloredPoints };
  }, [data, xKey, yKey, color]);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-400">
        No data available
      </div>
    );
  }

  const width = 600;
  const height = 400;
  const padding = { top: 20, right: 20, bottom: 60, left: 60 };

  return (
    <div className="w-full overflow-x-auto">
      <svg 
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        style={{ maxHeight: '400px' }}
      >
        {/* Grid lines */}
        {xTicks.map((tick, i) => (
          <line
            key={`x-grid-${i}`}
            x1={tick.x}
            y1={padding.top}
            x2={tick.x}
            y2={height - padding.bottom}
            stroke="#d1d5db"
            strokeWidth="0.5"
          />
        ))}
        {yTicks.map((tick, i) => (
          <line
            key={`y-grid-${i}`}
            x1={padding.left}
            y1={tick.y}
            x2={width - padding.right}
            y2={tick.y}
            stroke="#d1d5db"
            strokeWidth="0.5"
          />
        ))}

        {/* Axes */}
        <line
          x1={padding.left}
          y1={height - padding.bottom}
          x2={width - padding.right}
          y2={height - padding.bottom}
          stroke="#000000"
          strokeWidth="1.5"
        />
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={height - padding.bottom}
          stroke="#000000"
          strokeWidth="1.5"
        />

        {/* X-axis ticks and labels */}
        {xTicks.map((tick, i) => (
          <g key={`x-tick-${i}`}>
            <line
              x1={tick.x}
              y1={height - padding.bottom}
              x2={tick.x}
              y2={height - padding.bottom + 5}
              stroke="#000000"
              strokeWidth="1"
            />
            <text
              x={tick.x}
              y={height - padding.bottom + 20}
              textAnchor="middle"
              fontSize="11"
              fill="#374151"
              fontFamily="serif"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {/* Y-axis ticks and labels */}
        {yTicks.map((tick, i) => (
          <g key={`y-tick-${i}`}>
            <line
              x1={padding.left - 5}
              y1={tick.y}
              x2={padding.left}
              y2={tick.y}
              stroke="#000000"
              strokeWidth="1"
            />
            <text
              x={padding.left - 10}
              y={tick.y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#374151"
              fontFamily="serif"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {/* Axis labels */}
        <text
          x={width / 2}
          y={height - 10}
          textAnchor="middle"
          fontSize="12"
          fill="#000000"
          fontWeight="500"
          fontFamily="serif"
        >
          {xLabel}
        </text>
        <text
          x={-height / 2}
          y={15}
          textAnchor="middle"
          fontSize="12"
          fill="#000000"
          fontWeight="500"
          fontFamily="serif"
          transform={`rotate(-90, 15, ${height / 2})`}
        >
          {yLabel}
        </text>

        {/* Trend line */}
        {trendLine && (
          <line
            x1={trendLine.x1}
            y1={trendLine.y1}
            x2={trendLine.x2}
            y2={trendLine.y2}
            stroke="#dc2626"
            strokeWidth="2"
            strokeDasharray="5,5"
            opacity="0.6"
          />
        )}

        {/* Data points */}
        {points.map((point, i) => (
          <circle
            key={i}
            cx={point.x}
            cy={point.y}
            r="3"
            fill={point.color}
            opacity="0.6"
            stroke="#000000"
            strokeWidth="0.5"
            className="hover:opacity-100 transition-opacity cursor-pointer"
          >
            <title>{`${point.data.title}\n${xLabel}: ${point.data[xKey]}\n${yLabel}: ${point.data[yKey]}`}</title>
          </circle>
        ))}

        {/* Legend for price chart */}
        {xKey === 'avg_price' && (
          <g transform={`translate(${width - 150}, ${padding.top + 10})`}>
            <rect x="0" y="0" width="140" height="75" fill="white" stroke="#d1d5db" strokeWidth="1" rx="4" />
            <text x="10" y="15" fontSize="11" fontWeight="600" fontFamily="serif" fill="#374151">Price Range</text>
            
            <circle cx="15" cy="30" r="4" fill="#60a5fa" />
            <text x="25" y="34" fontSize="10" fontFamily="serif" fill="#374151">Low (&lt;$10)</text>
            
            <circle cx="15" cy="48" r="4" fill="#f59e0b" />
            <text x="25" y="52" fontSize="10" fontFamily="serif" fill="#374151">Medium ($10-$15)</text>
            
            <circle cx="15" cy="66" r="4" fill="#ef4444" />
            <text x="25" y="70" fontSize="10" fontFamily="serif" fill="#374151">High (&gt;$15)</text>
          </g>
        )}
      </svg>
    </div>
  );
}

function generateTicks(min, max, count) {
  const range = max - min;
  const step = range / (count - 1);
  return Array.from({ length: count }, (_, i) => min + step * i);
}
