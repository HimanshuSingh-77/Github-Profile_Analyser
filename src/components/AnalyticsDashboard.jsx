import React from 'react';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ScatterChart, Scatter, ZAxis
} from 'recharts';
import { PieChart as PieIcon, BarChart3, TrendingUp, ScatterChart as ScatterIcon } from 'lucide-react';
import { motion } from 'framer-motion';

const COLORS = [
  '#6366f1', // Indigo
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#3b82f6', // Blue
  '#f43f5e', // Rose
  '#14b8a6', // Teal
];

// Custom tooltip for Pie Chart
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#111827] border border-white/10 rounded-lg p-2 px-3 shadow-xl text-xs text-gray-200">
        <p className="font-semibold text-white">{payload[0].name}</p>
        <p className="text-indigo-400 mt-0.5">
          {payload[0].value} {payload[0].value === 1 ? 'repo' : 'repos'} ({payload[0].payload.percentage}%)
        </p>
      </div>
    );
  }
  return null;
};

// Custom tooltip for Bar Charts
const CustomBarTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#111827] border border-white/10 rounded-lg p-2.5 shadow-xl text-xs text-gray-200">
        <p className="font-bold text-white max-w-[200px] truncate">{payload[0].payload.name}</p>
        <p className="text-indigo-400 mt-1">
          {payload[0].name}: <span className="font-semibold text-white">{payload[0].value.toLocaleString()}</span>
        </p>
      </div>
    );
  }
  return null;
};

// Custom tooltip for Scatter Plot
const CustomScatterTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const formatSize = (kb) => {
      if (kb < 1024) return `${kb} KB`;
      return `${(kb / 1024).toFixed(1)} MB`;
    };
    return (
      <div className="bg-[#111827] border border-white/10 rounded-lg p-2.5 shadow-xl text-xs text-gray-200">
        <p className="font-bold text-white max-w-[200px] truncate">{data.name}</p>
        <p className="text-gray-300 mt-1">
          Stars: <span className="font-semibold text-amber-400">{data.stars}</span>
        </p>
        <p className="text-gray-300">
          Size: <span className="font-semibold text-cyan-400">{formatSize(data.size)}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function AnalyticsDashboard({ stats }) {
  const { languageData, topStarred, topForked, totalStars, totalForks, totalSize, averageStars } = stats;

  const hasRepos = topStarred && topStarred.length > 0;
  const hasLanguages = languageData && languageData.length > 0;

  // Format star distribution data (top 5 starred)
  const starChartData = topStarred.slice(0, 5).map(repo => ({
    name: repo.name,
    Stars: repo.stargazers_count,
  }));

  // Format fork distribution data (top 5 forked)
  const forkChartData = topForked.slice(0, 5).map(repo => ({
    name: repo.name,
    Forks: repo.forks_count,
  }));

  // Format scatter plot data (size vs stars for up to 30 repos)
  const scatterData = topStarred.slice(0, 30).map(repo => ({
    name: repo.name,
    size: repo.size,
    stars: repo.stargazers_count,
  }));

  if (!hasRepos) {
    return (
      <div className="w-full rounded-2xl glass-panel p-6 text-center">
        <p className="text-sm text-gray-400">No repository data available to display charts.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Overview Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Stars', value: totalStars, desc: 'Accumulated stars' },
          { label: 'Total Forks', value: totalForks, desc: 'Shared repositories' },
          { label: 'Average Stars', value: averageStars, desc: 'Per repository' },
          { label: 'Disk Footprint', value: `${(totalSize / 1024).toFixed(1)} MB`, desc: 'Total codebase size' }
        ].map((card, idx) => (
          <div key={idx} className="rounded-xl glass-panel p-4 border border-white/5">
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
              {card.label}
            </span>
            <span className="text-xl font-bold tracking-tight text-white mt-1 block">
              {card.value}
            </span>
            <span className="text-[10px] text-gray-500 block mt-0.5">
              {card.desc}
            </span>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Language Pie Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl glass-panel p-5 border border-white/5 flex flex-col h-[340px]"
        >
          <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <PieIcon className="h-4 w-4 text-indigo-400" /> Language Distribution
          </h4>
          
          {hasLanguages ? (
            <div className="flex-1 min-h-0 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="95%">
                <PieChart>
                  <Pie
                    data={languageData.slice(0, 8)} // Show top 8 languages
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {languageData.slice(0, 8).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                  <Legend 
                    layout="vertical" 
                    align="right" 
                    verticalAlign="middle"
                    iconSize={8}
                    iconType="circle"
                    wrapperStyle={{ fontSize: '10px', color: '#9ca3af' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-xs text-gray-500 italic">No language data found.</p>
            </div>
          )}
        </motion.div>

        {/* Stars per Repository Bar Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="rounded-2xl glass-panel p-5 border border-white/5 flex flex-col h-[340px]"
        >
          <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-indigo-400" /> Top Stars per Repository
          </h4>
          
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={starChartData} margin={{ left: -10, right: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#9ca3af" 
                  fontSize={8} 
                  tickLine={false}
                  tickFormatter={(val) => val.length > 10 ? `${val.substring(0, 8)}...` : val}
                />
                <YAxis stroke="#9ca3af" fontSize={8} tickLine={false} />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="Stars" fill="#818cf8" radius={[4, 4, 0, 0]}>
                  {starChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="url(#starGradient)" />
                  ))}
                </Bar>
                <defs>
                  <linearGradient id="starGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Forks per Repository Bar Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl glass-panel p-5 border border-white/5 flex flex-col h-[340px]"
        >
          <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-indigo-400" /> Top Forks per Repository
          </h4>
          
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forkChartData} margin={{ left: -10, right: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#9ca3af" 
                  fontSize={8} 
                  tickLine={false}
                  tickFormatter={(val) => val.length > 10 ? `${val.substring(0, 8)}...` : val}
                />
                <YAxis stroke="#9ca3af" fontSize={8} tickLine={false} />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="Forks" fill="#c084fc" radius={[4, 4, 0, 0]}>
                  {forkChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="url(#forkGradient)" />
                  ))}
                </Bar>
                <defs>
                  <linearGradient id="forkGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c084fc" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Repository Size vs Stars Scatter Plot */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-2xl glass-panel p-5 border border-white/5 flex flex-col h-[340px]"
        >
          <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <ScatterIcon className="h-4 w-4 text-indigo-400" /> Size vs Traction (Stars)
          </h4>
          
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ left: -10, right: 10, bottom: 5 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis 
                  type="number" 
                  dataKey="size" 
                  name="size" 
                  unit="KB" 
                  stroke="#9ca3af" 
                  fontSize={8} 
                  tickLine={false}
                  tickFormatter={(val) => val >= 1024 ? `${(val/1024).toFixed(0)}MB` : `${val}KB`}
                />
                <YAxis type="number" dataKey="stars" name="stars" stroke="#9ca3af" fontSize={8} tickLine={false} />
                <ZAxis range={[60, 200]} />
                <Tooltip content={<CustomScatterTooltip />} />
                <Scatter name="Repository" data={scatterData} fill="#22d3ee" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

      </div>

    </div>
  );
}
