'use client';

import { useMemo } from 'react';

export default function BarChart({ data, xKey, yKey, color = '#3b82f6' }) {
  const { bars, yScale, yTicks, maxValue } = useMemo(() => {
    if (!data || data.length === 0) {
      return { bars: [], yScale: () => 0, yTicks: [], maxValue: 0 };
    }

    const width = 600;
    const height = 400;
    const padding = { top: 20, right: 20, bottom: 100, left: 60 };

    const values = data.map(d => d[yKey]);
    const maxValue = Math.max(...values);
    const chartHeight = height - padding.top - padding.bottom;
    const barWidth = (width - padding.left - padding.right) / data.length;

    const yScale = (value) => 
      height - padding.bottom - (value / maxValue) * chartHeight;

    const bars = data.map((d, i) => ({
      x: padding.left + i * barWidth,
      y: yScale(d[yKey]),
      width: barWidth * 0.8,
      height: chartHeight - (yScale(d[yKey]) - (height - padding.bottom - chartHeight)),
      label: d[xKey],
      value: d[yKey]
    }));

    // Generate Y-axis ticks
    const yTicks = generateTicks(0, maxValue, 5).map(value => ({
      value,
      y: yScale(value),
      label: value.toFixed(0)
    }));

    return { bars, yScale, yTicks, maxValue, width, height, padding, barWidth };
  }, [data, xKey, yKey]);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-400">
        No data available
      </div>
    );
  }

  const width = 600;
  const height = 400;
  const padding = { top: 20, right: 20, bottom: 100, left: 60 };

  return (
    <div className="w-full overflow-x-auto">
      <svg 
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        style={{ maxHeight: '400px' }}
      >
        {/* Grid lines */}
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

        {/* Bars */}
        {bars.map((bar, i) => (
          <g key={i}>
            <rect
              x={bar.x}
              y={bar.y}
              width={bar.width}
              height={bar.height}
              fill={color}
              opacity="0.8"
              stroke="#000000"
              strokeWidth="0.5"
              className="hover:opacity-100 transition-opacity cursor-pointer"
            >
              <title>{`${bar.label}: ${bar.value}`}</title>
            </rect>
            {/* X-axis labels */}
            <text
              x={bar.x + bar.width / 2}
              y={height - padding.bottom + 15}
              textAnchor="end"
              fontSize="9"
              fill="#374151"
              fontFamily="serif"
              transform={`rotate(-45, ${bar.x + bar.width / 2}, ${height - padding.bottom + 15})`}
            >
              {bar.label.length > 20 ? bar.label.substring(0, 20) + '...' : bar.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function generateTicks(min, max, count) {
  const range = max - min;
  const step = range / (count - 1);
  return Array.from({ length: count }, (_, i) => min + step * i);
}
