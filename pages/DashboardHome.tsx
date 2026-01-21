import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Phone, Users, Clock, Activity } from 'lucide-react';
import { StatsCard } from '../components/StatsCard';

const callVolumeData = [
  { name: 'Mon', calls: 40 },
  { name: 'Tue', calls: 30 },
  { name: 'Wed', calls: 20 },
  { name: 'Thu', calls: 27 },
  { name: 'Fri', calls: 18 },
  { name: 'Sat', calls: 23 },
  { name: 'Sun', calls: 34 },
];

const sentimentData = [
  { name: '00:00', score: 80 },
  { name: '04:00', score: 85 },
  { name: '08:00', score: 65 },
  { name: '12:00', score: 75 },
  { name: '16:00', score: 90 },
  { name: '20:00', score: 85 },
];

export const DashboardHome: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <div className="flex space-x-2">
          <select className="bg-slate-800 border border-slate-700 text-slate-300 rounded-lg px-3 py-2 text-sm">
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
            <option>This Month</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total Calls" 
          value="1,284" 
          trend="+12.5%" 
          trendUp={true} 
          icon={Phone} 
          color="text-blue-500" 
        />
        <StatsCard 
          title="Active Agents" 
          value="24" 
          trend="+4" 
          trendUp={true} 
          icon={Activity} 
          color="text-green-500" 
        />
        <StatsCard 
          title="Avg. Duration" 
          value="4m 12s" 
          trend="-30s" 
          trendUp={false} 
          icon={Clock} 
          color="text-orange-500" 
        />
        <StatsCard 
          title="Total Leads" 
          value="843" 
          trend="+8.2%" 
          trendUp={true} 
          icon={Users} 
          color="text-purple-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Call Volume Chart */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-4">Weekly Call Volume</h3>
          {/* Added w-full and min-w-0 to prevent flex/grid overflow issues affecting Recharts */}
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={callVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Bar dataKey="calls" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sentiment Trend */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-4">Customer Sentiment Score</h3>
          {/* Added w-full and min-w-0 to prevent flex/grid overflow issues affecting Recharts */}
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sentimentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Recent System Alerts</h3>
        <div className="space-y-4">
           {[
             { msg: "High call volume detected in Region US-East", type: "warning", time: "10 mins ago" },
             { msg: "Agent 'SalesBot-01' success rate improved by 5%", type: "success", time: "1 hour ago" },
             { msg: "API Latency spike detected on endpoint /v1/voice", type: "error", time: "2 hours ago" },
           ].map((alert, i) => (
             <div key={i} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    alert.type === 'warning' ? 'bg-orange-500' :
                    alert.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <span className="text-slate-300 text-sm">{alert.msg}</span>
                </div>
                <span className="text-xs text-slate-500">{alert.time}</span>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};