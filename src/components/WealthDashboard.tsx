import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  Cell,
  Legend
} from 'recharts';
import { TrendingUp, DollarSign, PieChart, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import { cn } from '../utils';

const historicalData = [
  { month: 'Sep', portfolio: 45000, savings: 12000 },
  { month: 'Oct', portfolio: 52000, savings: 15000 },
  { month: 'Nov', portfolio: 48000, savings: 18000 },
  { month: 'Dec', portfolio: 61000, savings: 22000 },
  { month: 'Jan', portfolio: 68000, savings: 25000 },
  { month: 'Feb', portfolio: 75000, savings: 28000 },
];

const budgetData = [
  { name: 'Housing', value: 2500, color: '#00F0FF' },
  { name: 'Investments', value: 3500, color: '#10B981' },
  { name: 'Research', value: 1200, color: '#8B5CF6' },
  { name: 'Operations', value: 800, color: '#F59E0B' },
  { name: 'Misc', value: 500, color: '#EF4444' },
];

export function WealthDashboard() {
  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-gray-50/30">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatCard 
          title="Net Worth" 
          value="$103,000" 
          change="+12.5%" 
          isPositive={true} 
          icon={<DollarSign className="w-8 h-8 text-white" />} 
        />
        <StatCard 
          title="Portfolio Growth" 
          value="$75,000" 
          change="+8.2%" 
          isPositive={true} 
          icon={<TrendingUp className="w-8 h-8 text-white" />} 
        />
        <StatCard 
          title="Monthly Savings" 
          value="$2,800" 
          change="-2.1%" 
          isPositive={false} 
          icon={<PieChart className="w-8 h-8 text-white" />} 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Historical Performance - Spans 2 columns on large screens */}
        <div className="xl:col-span-2 bg-white border border-nexus-border rounded-3xl p-8 shadow-xl">
          <h3 className="text-base font-mono font-bold uppercase tracking-widest mb-8 flex items-center gap-4 text-nexus-accent">
            <Activity className="w-6 h-6 text-nexus-accent" />
            Historical Performance
          </h3>
          <div className="h-[600px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke="#6B7280" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="#6B7280" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `$${value/1000}k`}
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '16px', fontSize: '14px', color: '#111827', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: '#111827', fontWeight: 'bold' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '30px' }} />
                <Line 
                  type="monotone" 
                  dataKey="portfolio" 
                  stroke="#111827" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#111827' }} 
                  activeDot={{ r: 8 }} 
                  name="Portfolio"
                />
                <Line 
                  type="monotone" 
                  dataKey="savings" 
                  stroke="#6B7280" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#6B7280' }} 
                  name="Savings"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Budget Allocation */}
        <div className="bg-white border border-nexus-border rounded-3xl p-8 shadow-xl">
          <h3 className="text-base font-mono font-bold uppercase tracking-widest mb-8 flex items-center gap-4 text-nexus-accent">
            <PieChart className="w-6 h-6 text-nexus-accent" />
            Budget Allocation
          </h3>
          <div className="h-[600px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#6B7280" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  width={100}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                  contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '16px', fontSize: '14px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={40}>
                  {budgetData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, change, isPositive, icon }: { 
  title: string; 
  value: string; 
  change: string; 
  isPositive: boolean;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-nexus-border rounded-3xl p-8 space-y-4 shadow-xl hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="w-14 h-14 rounded-2xl bg-nexus-accent flex items-center justify-center shadow-xl">
          {icon}
        </div>
        <div className={cn(
          "flex items-center gap-1.5 text-[12px] font-mono font-bold px-3 py-1 rounded-full",
          isPositive ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50"
        )}>
          {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          {change}
        </div>
      </div>
      <div>
        <p className="text-[12px] text-nexus-text-dim uppercase tracking-widest font-bold mb-1">{title}</p>
        <h4 className="text-3xl font-mono font-bold tracking-tight text-nexus-accent">{value}</h4>
      </div>
    </div>
  );
}
