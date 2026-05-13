import { useState } from 'react'
import data from './bakeryData.json'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import './App.css'

const DOW_ORDER = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const dowSorted = [...data.revenue_by_dow].sort(
  (a,b) => DOW_ORDER.indexOf(a.dow) - DOW_ORDER.indexOf(b.dow)
)

const PALETTE = {
  amber:'#D97706', brown:'#78350F', warm1:'#B45309',
  sand:'#F59E0B', green:'#059669', red:'#DC2626', warm4:'#FCD34D'
}
const PIE_COLORS = ['#78350F','#B45309','#D97706','#F59E0B','#FCD34D']

const fmt = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n)
const fmtFull = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2}).format(n)

const CustomTooltipPnl = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p,i) => <p key={i} style={{color:p.color}}>{p.name}: {fmtFull(p.value)}</p>)}
    </div>
  )
}
const CustomTooltipBar = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return <div className="tooltip"><p className="tooltip-label">{label}</p><p style={{color:PALETTE.amber}}>{fmtFull(payload[0].value)}</p></div>
}
const KpiCard = ({ label, value, sub, accent, icon }) => (
  <div className="kpi-card">
    <div className="kpi-icon">{icon}</div>
    <div className="kpi-body">
      <p className="kpi-label">{label}</p>
      <p className="kpi-value" style={{color:accent}}>{value}</p>
      {sub && <p className="kpi-sub">{sub}</p>}
    </div>
  </div>
)

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const { kpis, daily_pnl, revenue_by_product, revenue_by_category, expenses_by_subcategory, inventory } = data

  const pnlData = daily_pnl.map(d => ({
    ...d, date: d.date.slice(5),
    profit: +d.profit.toFixed(2), revenue: +d.revenue.toFixed(2), expenses: +d.expenses.toFixed(2)
  }))

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <span className="logo">🧁</span>
          <div>
            <h1 className="site-title">Crumble & Co.</h1>
            <p className="site-sub">Operations Dashboard · Apr 13 – May 13, 2026</p>
          </div>
        </div>
        <nav className="tabs">
          {['overview','products','expenses'].map(t => (
            <button key={t} className={`tab-btn ${activeTab===t?'active':''}`} onClick={() => setActiveTab(t)}>
              {t.charAt(0).toUpperCase()+t.slice(1)}
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        {activeTab === 'overview' && (<>
          <div className="kpi-grid">
            <KpiCard icon="💰" label="Total Revenue" value={fmt(kpis.total_revenue)} accent={PALETTE.amber}/>
            <KpiCard icon="🧾" label="Total Orders" value={kpis.total_orders.toLocaleString()} accent={PALETTE.brown} sub="876 items sold"/>
            <KpiCard icon="🛒" label="Avg Order Value" value={fmtFull(kpis.avg_order_value)} accent={PALETTE.warm1}/>
            <KpiCard icon="📉" label="Total Expenses" value={fmt(kpis.total_expenses)} accent={PALETTE.red}/>
            <KpiCard icon={kpis.net_profit>=0?'📈':'⚠️'} label="Net Profit" value={fmtFull(kpis.net_profit)} accent={kpis.net_profit>=0?PALETTE.green:PALETTE.red} sub={`${kpis.profit_margin}% margin`}/>
          </div>

          <div className="card full-width">
            <h2 className="card-title">Daily Revenue vs Expenses</h2>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={pnlData} margin={{top:10,right:20,left:10,bottom:0}}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={PALETTE.amber} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={PALETTE.amber} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={PALETTE.red} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={PALETTE.red} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5D6B8"/>
                <XAxis dataKey="date" tick={{fontSize:11,fill:'#92774A'}} tickLine={false} axisLine={false} interval={3}/>
                <YAxis tick={{fontSize:11,fill:'#92774A'}} tickLine={false} axisLine={false} tickFormatter={v=>`$${(v/1000).toFixed(1)}k`}/>
                <Tooltip content={<CustomTooltipPnl/>}/>
                <Legend wrapperStyle={{fontSize:12,paddingTop:8}}/>
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke={PALETTE.amber} fill="url(#rev)" strokeWidth={2} dot={false}/>
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke={PALETTE.red} fill="url(#exp)" strokeWidth={2} dot={false}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card half">
            <h2 className="card-title">Revenue by Day of Week</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dowSorted} margin={{top:10,right:10,left:0,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5D6B8" vertical={false}/>
                <XAxis dataKey="dow" tick={{fontSize:12,fill:'#92774A'}} tickLine={false} axisLine={false}/>
                <YAxis tick={{fontSize:11,fill:'#92774A'}} tickLine={false} axisLine={false} tickFormatter={v=>`$${(v/1000).toFixed(1)}k`}/>
                <Tooltip content={<CustomTooltipBar/>}/>
                <Bar dataKey="revenue" fill={PALETTE.amber} radius={[6,6,0,0]}>
                  {dowSorted.map((_,i) => <Cell key={i} fill={i>=5?PALETTE.brown:PALETTE.amber}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p className="chart-note">Weekends highlighted in brown</p>
          </div>

          <div className="card half">
            <h2 className="card-title">Revenue by Category</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={revenue_by_category} dataKey="revenue" nameKey="category" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4}
                  label={({category,percent}) => `${category} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                  {revenue_by_category.map((_,i) => <Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]}/>)}
                </Pie>
                <Tooltip formatter={v => fmtFull(v)}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </>)}

        {activeTab === 'products' && (<>
          <div className="card full-width">
            <h2 className="card-title">Revenue by Product (30 Days)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[...revenue_by_product].reverse()} layout="vertical" margin={{top:5,right:30,left:130,bottom:5}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5D6B8" horizontal={false}/>
                <XAxis type="number" tick={{fontSize:11,fill:'#92774A'}} tickLine={false} axisLine={false} tickFormatter={v=>`$${(v/1000).toFixed(1)}k`}/>
                <YAxis type="category" dataKey="product" tick={{fontSize:12,fill:'#4B3A1F'}} tickLine={false} axisLine={false} width={125}/>
                <Tooltip content={<CustomTooltipBar/>}/>
                <Bar dataKey="revenue" fill={PALETTE.amber} radius={[0,6,6,0]}>
                  {[...revenue_by_product].reverse().map((_,i) => {
                    const cols = ['#FEF3C7','#FDE68A',PALETTE.warm4,PALETTE.sand,PALETTE.amber,PALETTE.warm1,PALETTE.brown]
                    return <Cell key={i} fill={cols[Math.min(i,cols.length-1)]}/>
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card full-width">
            <h2 className="card-title">Inventory & Margin Snapshot</h2>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Product</th><th>Gross Margin</th><th>Stock (Units)</th><th>Status</th></tr></thead>
                <tbody>
                  {inventory.map((item,i) => (
                    <tr key={i} className={i%2===1?'alt-row':''}>
                      <td className="td-bold">{item.product}</td>
                      <td>
                        <div className="margin-bar-wrap">
                          <div className="margin-bar" style={{width:`${item.margin}%`}}/>
                          <span>{item.margin}%</span>
                        </div>
                      </td>
                      <td>{item.stock}</td>
                      <td><span className={`badge ${item.reorder?.includes('⚠️')?'badge-warn':'badge-ok'}`}>{item.reorder}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>)}

        {activeTab === 'expenses' && (<>
          <div className="kpi-grid">
            <KpiCard icon="🧾" label="Total Expenses" value={fmt(kpis.total_expenses)} accent={PALETTE.red}/>
            <KpiCard icon="💰" label="Total Revenue" value={fmt(kpis.total_revenue)} accent={PALETTE.amber}/>
            <KpiCard icon="📊" label="Net Profit" value={fmtFull(kpis.net_profit)} accent={kpis.net_profit>=0?PALETTE.green:PALETTE.red} sub={`${kpis.profit_margin}% margin`}/>
          </div>

          <div className="card half">
            <h2 className="card-title">Expenses Breakdown</h2>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={expenses_by_subcategory} dataKey="amount" nameKey="subcategory" cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={4}>
                  {expenses_by_subcategory.map((_,i) => <Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]}/>)}
                </Pie>
                <Legend wrapperStyle={{fontSize:12}}/>
                <Tooltip formatter={v => fmtFull(v)}/>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card half">
            <h2 className="card-title">Expense Categories</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={expenses_by_subcategory} margin={{top:10,right:20,left:10,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5D6B8" vertical={false}/>
                <XAxis dataKey="subcategory" tick={{fontSize:11,fill:'#92774A'}} tickLine={false} axisLine={false}/>
                <YAxis tick={{fontSize:11,fill:'#92774A'}} tickLine={false} axisLine={false} tickFormatter={v=>`$${(v/1000).toFixed(1)}k`}/>
                <Tooltip content={<CustomTooltipBar/>}/>
                <Bar dataKey="amount" radius={[6,6,0,0]}>
                  {expenses_by_subcategory.map((_,i) => <Cell key={i} fill={PIE_COLORS[i]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card full-width">
            <h2 className="card-title">Daily Profit / Loss</h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={pnlData} margin={{top:10,right:20,left:10,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5D6B8" vertical={false}/>
                <XAxis dataKey="date" tick={{fontSize:11,fill:'#92774A'}} tickLine={false} axisLine={false} interval={3}/>
                <YAxis tick={{fontSize:11,fill:'#92774A'}} tickLine={false} axisLine={false}/>
                <Tooltip content={<CustomTooltipPnl/>}/>
                <Bar dataKey="profit" name="Profit" radius={[4,4,0,0]}>
                  {pnlData.map((d,i) => <Cell key={i} fill={d.profit>=0?PALETTE.green:PALETTE.red}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>)}
      </main>

      <footer className="footer">Built with dummy data · Crumble & Co. Bakery · 2026</footer>
    </div>
  )
}
