import React from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

interface SeverityDataPoint {
  name: string
  value: number
  color: string
}

interface SeverityChartProps {
  data: SeverityDataPoint[]
  type?: 'donut' | 'bar'
  height?: number
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-bg-secondary border border-white/10 rounded px-3 py-2 text-[10px] font-mono shadow-lg">
        <span style={{ color: payload[0].payload.color }} className="font-bold">
          {payload[0].name}
        </span>
        <span className="text-text-secondary ml-2">{payload[0].value}</span>
      </div>
    )
  }
  return null
}

const SeverityChart: React.FC<SeverityChartProps> = ({
  data,
  type = 'donut',
  height = 200,
}) => {
  if (type === 'donut') {
    return (
      <div role="region" aria-label="Severity Distribution Pie Chart" style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="75%"
              paddingAngle={3}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return (
    <div role="region" aria-label="Severity Distribution Bar Chart" style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" barSize={10}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.05)"
          horizontal={false}
        />
        <XAxis
          type="number"
          stroke="#555d74"
          fontSize={9}
          tickLine={false}
          axisLine={false}
          fontFamily="JetBrains Mono"
        />
        <YAxis
          type="category"
          dataKey="name"
          stroke="#555d74"
          fontSize={9}
          tickLine={false}
          axisLine={false}
          width={55}
          fontFamily="JetBrains Mono"
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(61,142,240,0.06)' }} />
        <Bar dataKey="value" radius={[0, 3, 3, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
    </div>
  )
}

export default SeverityChart
