import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ChartData } from '../types';

const COLORS = ['#ff5c35', '#0f8b8d', '#f4c430', '#315cfd', '#1f2937'];

export function TrendCharts({ data }: { data: ChartData }) {
  return (
    <section className="panel chart-grid">
      <ChartCard title="최근 업로드 분포">
        <BarChart data={data.uploadsByDay}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8dfd2" />
          <XAxis dataKey="day" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="uploads" fill="#ff5c35" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ChartCard>
      <ChartCard title="키워드 언급량">
        <BarChart data={data.keywordMentions} layout="vertical" margin={{ left: 36 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8dfd2" />
          <XAxis type="number" allowDecimals={false} />
          <YAxis dataKey="keyword" type="category" width={84} />
          <Tooltip />
          <Bar dataKey="mentions" fill="#0f8b8d" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ChartCard>
      <ChartCard title="Hype Score 분포">
        <BarChart data={data.hypeDistribution}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8dfd2" />
          <XAxis dataKey="bucket" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#315cfd" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ChartCard>
      <ChartCard title="Shorts vs Longform">
        <PieChart>
          <Pie data={data.formatRatio} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={4}>
            {data.formatRatio.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
          </Pie>
          <Tooltip />
        </PieChart>
      </ChartCard>
    </section>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactElement }) {
  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={240}>{children}</ResponsiveContainer>
    </div>
  );
}
