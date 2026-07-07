import React, { useState } from 'react';
import { HelpCircle, Key, Activity, CalendarDays } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ContributionGraph({ contributions, source }) {
  const [hoveredDay, setHoveredDay] = useState(null);

  if (!contributions || !contributions.weeks || contributions.weeks.length === 0) {
    return (
      <div className="w-full rounded-2xl glass-panel p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-indigo-400" />
          Contribution Activity
        </h3>
        <p className="text-sm text-gray-400">No contribution data available.</p>
      </div>
    );
  }

  // Calculate some simple statistics
  const weeks = contributions.weeks;
  const allDays = weeks.flatMap(w => w.contributionDays || []);
  const totalCount = allDays.reduce((acc, day) => acc + (day.contributionCount || 0), 0);
  
  // Find max contributions on a single day
  const maxContributions = allDays.length > 0 
    ? Math.max(...allDays.map(d => d.contributionCount || 0)) 
    : 0;

  // Active days count
  const activeDaysCount = allDays.filter(d => (d.contributionCount || 0) > 0).length;
  const activePercentage = allDays.length > 0 
    ? ((activeDaysCount / allDays.length) * 100).toFixed(0) 
    : 0;

  // Render day of week labels (left side)
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Identify months positions for headers
  const monthLabels = [];
  let prevMonth = '';

  weeks.forEach((week, wIndex) => {
    const firstDay = week.contributionDays?.[0];
    if (firstDay) {
      const date = new Date(firstDay.date);
      const monthName = date.toLocaleString('en-US', { month: 'short' });
      if (monthName !== prevMonth) {
        monthLabels.push({ label: monthName, index: wIndex });
        prevMonth = monthName;
      }
    }
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="w-full rounded-2xl glass-panel p-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-400" />
            Contribution Activity Graph
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Visualizing repository commits, issues, pull requests, and code activities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {source === 'fallback-events' ? (
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[11px] font-medium text-amber-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse"></span>
              90 Days Fallback (Public Events)
            </div>
          ) : (
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              1 Year Calendar (GraphQL API)
            </div>
          )}

          <span className="text-sm font-semibold text-gray-200">
            {totalCount.toLocaleString()} {source === 'fallback-events' ? 'recent actions' : 'contributions'}
          </span>
        </div>
      </div>

      {source === 'fallback-events' && (
        <div className="mb-6 rounded-xl bg-indigo-500/5 border border-indigo-500/10 p-3.5 flex items-start gap-3">
          <HelpCircle className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-white">Unlock full 1-year contribution details</h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Without authentication, GitHub REST API does not provide a complete historical contribution calendar. 
              Adding an optional Personal Access Token (classic or fine-grained) in the settings top-right loads the 
              full 1-year GraphQL activity map.
            </p>
          </div>
        </div>
      )}

      {/* Main Grid Wrapper */}
      <div className="relative">
        <div className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          <div className="min-w-[650px] pr-4 select-none">
            
            {/* Months Header Row */}
            <div className="relative h-6 text-[10px] text-gray-500 font-medium mb-1">
              {monthLabels.map((ml, idx) => {
                // Approximate left offset using percentage
                const leftPos = (ml.index / weeks.length) * 100;
                return (
                  <span
                    key={idx}
                    className="absolute"
                    style={{ left: `${leftPos}%` }}
                  >
                    {ml.label}
                  </span>
                );
              })}
            </div>

            {/* Grid Container */}
            <div className="flex gap-[3.5px]">
              
              {/* Day Labels Column */}
              <div className="flex flex-col justify-between text-[9px] text-gray-500 font-medium h-[112px] pr-2 mt-[2px]">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
              </div>

              {/* Weeks Columns */}
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3.5px]">
                  {week.contributionDays.map((day, dIdx) => (
                    <div
                      key={dIdx}
                      onMouseEnter={() => setHoveredDay(day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className="w-3.5 h-3.5 rounded-[2.5px] cursor-pointer transition-all duration-150 hover:scale-125 hover:z-10"
                      style={{ 
                        backgroundColor: day.color,
                        boxShadow: hoveredDay?.date === day.date ? `0 0 8px ${day.color}` : 'none'
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Dynamic Tooltip Detail Line */}
        <div className="h-6 mt-4 flex items-center justify-between text-xs text-gray-400">
          <div className="min-h-5">
            {hoveredDay ? (
              <motion.span
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-medium text-gray-200"
              >
                <strong>{hoveredDay.contributionCount}</strong> contribution{hoveredDay.contributionCount !== 1 ? 's' : ''} on {new Date(hoveredDay.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
              </motion.span>
            ) : (
              <span className="italic text-gray-500">Hover over the calendar cells to view daily activity.</span>
            )}
          </div>

          {/* Color Legend */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px]">Less</span>
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#171b21] border border-white/5" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#0e4429]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#006d32]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#26a641]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#39d353]" />
            <span className="text-[10px]">More</span>
          </div>
        </div>
      </div>

      {/* Grid Stats Footnotes */}
      <div className="grid grid-cols-3 gap-4 border-t border-white/5 pt-4 mt-4 text-center">
        <div>
          <div className="text-sm font-bold text-white">
            {activePercentage}%
          </div>
          <div className="text-[10px] text-gray-500 uppercase tracking-wider">
            Active Days
          </div>
        </div>
        <div>
          <div className="text-sm font-bold text-white">
            {maxContributions}
          </div>
          <div className="text-[10px] text-gray-500 uppercase tracking-wider">
            Max/Day
          </div>
        </div>
        <div>
          <div className="text-sm font-bold text-white">
            {weeks.length}
          </div>
          <div className="text-[10px] text-gray-500 uppercase tracking-wider">
            Weeks Tracked
          </div>
        </div>
      </div>

    </motion.div>
  );
}
