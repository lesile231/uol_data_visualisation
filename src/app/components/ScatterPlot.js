'use client';

import { useMemo } from 'react';

export default function ScatterPlot({ data, xKey, yKey, xLabel, yLabel, color = '#3b82f6' }) {
  const { points, xScale, yScale, xTicks, yTicks } = useMemo(() => {
    if (!data || data.length === 0) {
      return { points: [], xScale: () => 0, yScale: () => 0, xTicks: [], yTicks: [] };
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

    const points = data.map(d => ({
      x: xScale(d[xKey]),
      y: yScale(d[yKey]),
      data: d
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

    return { points, xScale, yScale, xTicks, yTicks, width, height, padding };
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

        {/* Data points */}
        {points.map((point, i) => (
          <circle
            key={i}
            cx={point.x}
            cy={point.y}
            r="3"
            fill={color}
            opacity="0.7"
            stroke="#000000"
            strokeWidth="0.5"
            className="hover:opacity-100 transition-opacity cursor-pointer"
          >
            <title>{`${point.data.title}\n${xLabel}: ${point.data[xKey]}\n${yLabel}: ${point.data[yKey]}`}</title>
          </circle>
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
