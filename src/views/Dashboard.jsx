import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, LayoutDashboard, FolderKanban, BarChart3, 
  AlertTriangle, RotateCcw, Key
} from 'lucide-react';
import { Github } from '../components/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { useGitHubData } from '../hooks/useGitHubData';
import ProfileHeader from '../components/ProfileHeader';
import ContributionGraph from '../components/ContributionGraph';
import RepoList from '../components/RepoList';
import AnalyticsDashboard from '../components/AnalyticsDashboard';

export default function Dashboard() {
  const { username } = useParams();
  const { data, loading, error, rateLimitExceeded, invalidToken } = useGitHubData(username);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'repos' | 'analytics'

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'repos', label: 'Repositories', icon: FolderKanban },
    { id: 'analytics', label: 'Analytics & Charts', icon: BarChart3 },
  ];

  // 1. Loading Skeleton View
  if (loading) {
    return <DashboardSkeleton />;
  }

  // 2. Error View
  if (error) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md rounded-2xl glass-panel p-6 border border-rose-500/20 text-center space-y-4 glow-purple"
        >
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/10 text-rose-400">
            <AlertTriangle className="h-7 w-7" />
          </div>
          
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-white">Analysis Failed</h3>
            <p className="text-sm text-gray-300 leading-relaxed px-2">
              {error}
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            {(rateLimitExceeded || invalidToken) && (
              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open-github-token-modal'));
                }}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20"
              >
                <Key className="h-3.5 w-3.5" />
                {invalidToken ? 'Reconfigure / Remove Token' : 'Configure Token'}
              </button>
            )}

            <div className="flex gap-2">
              <Link
                to="/"
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 rounded-lg transition-all flex items-center justify-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back Home
              </Link>
              
              <button
                onClick={() => window.location.reload()}
                className="flex-1 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-xs font-semibold text-white rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Retry
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // If no data (e.g. initial state before URL load, though hooks resolve fast)
  if (!data) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Back Button & Tab Navigator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        <Link 
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Search
        </Link>

        {/* Tab Buttons */}
        <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  isActive
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Dynamic Workspace with Page Transitions */}
      <div className="min-h-[500px]">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <ProfileHeader profile={data.profile} />
              
              <ContributionGraph 
                contributions={data.contributions} 
                source={data.contributionSource} 
              />
            </motion.div>
          )}

          {activeTab === 'repos' && (
            <motion.div
              key="repos"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <RepoList repos={data.repos} />
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <AnalyticsDashboard stats={data.stats} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

// 3. Shimmer Loading State Skeleton
function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Controls skeleton */}
      <div className="flex items-center justify-between h-9">
        <div className="w-24 h-4 bg-white/5 rounded animate-pulse" />
        <div className="w-72 h-8 bg-white/5 rounded-xl animate-pulse" />
      </div>

      {/* Profile Header skeleton */}
      <div className="rounded-2xl glass-panel p-6 border border-white/5 space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="h-24 w-24 rounded-2xl bg-white/5 animate-pulse shrink-0" />
          <div className="space-y-3 flex-1 w-full">
            <div className="h-6 w-48 bg-white/5 rounded animate-pulse" />
            <div className="h-4 w-full max-w-md bg-white/5 rounded animate-pulse" />
            <div className="h-4 w-32 bg-white/5 rounded animate-pulse" />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/5">
          {[1, 2, 3, 4].map(idx => (
            <div key={idx} className="h-20 bg-white/5 rounded-xl border border-white/5 animate-pulse" />
          ))}
        </div>
      </div>

      {/* Contribution Calendar skeleton */}
      <div className="rounded-2xl glass-panel p-6 border border-white/5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="space-y-1.5">
            <div className="h-5 w-40 bg-white/5 rounded animate-pulse" />
            <div className="h-3 w-56 bg-white/5 rounded animate-pulse" />
          </div>
          <div className="h-6 w-24 bg-white/5 rounded-full animate-pulse" />
        </div>

        {/* Calendar Grid Shimmer */}
        <div className="h-28 bg-white/5 rounded-xl animate-shimmer" />
      </div>

    </div>
  );
}
