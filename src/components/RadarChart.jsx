import {
  RadarChart as RechartsRadar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import './RadarChart.css';

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const { subject, score, fullMark } = payload[0].payload;
    return (
      <div className="radar-chart__tooltip">
        <p className="radar-chart__tooltip-subject">{subject}</p>
        <p className="radar-chart__tooltip-score">
          {score} <span className="radar-chart__tooltip-max">/ {fullMark}</span>
        </p>
      </div>
    );
  }
  return null;
}

function RadarChart({ data = [], title = '' }) {
  return (
    <div className="radar-chart">
      <div className="radar-chart__card">
        {title && <h3 className="radar-chart__title">{title}</h3>}
        <div className="radar-chart__container">
          <ResponsiveContainer width="100%" height={350}>
            <RechartsRadar
              cx="50%"
              cy="50%"
              outerRadius="75%"
              data={data}
            >
              <PolarGrid
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="3 3"
              />
              <PolarAngleAxis
                dataKey="subject"
                tick={{
                  fill: '#94a3b8',
                  fontSize: 12,
                  fontFamily: 'Inter, sans-serif',
                }}
              />
              <PolarRadiusAxis
                angle={90}
                tick={{
                  fill: '#64748b',
                  fontSize: 10,
                  fontFamily: 'Inter, sans-serif',
                }}
                axisLine={false}
                tickCount={5}
              />
              <Radar
                name="Score"
                dataKey="score"
                stroke="#6366f1"
                strokeWidth={2}
                fill="rgba(99, 102, 241, 0.3)"
                fillOpacity={1}
                dot={{
                  r: 4,
                  fill: '#6366f1',
                  stroke: '#818cf8',
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  fill: '#818cf8',
                  stroke: '#fff',
                  strokeWidth: 2,
                }}
              />
              <Tooltip content={<CustomTooltip />} />
            </RechartsRadar>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default RadarChart;
