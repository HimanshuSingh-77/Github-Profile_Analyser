import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, History, Key, CheckCircle, ArrowRight } from 'lucide-react';
import { Github } from '../components/icons';
import { motion } from 'framer-motion';
import { getStoredToken } from '../services/githubService';

export default function Home() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [recents, setRecents] = useState([]);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    // Load recent searches
    const storedRecents = JSON.parse(localStorage.getItem('gh_recents') || '[]');
    setRecents(storedRecents);
    
    // Load token status
    const token = getStoredToken();
    setHasToken(!!token);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      // Save to recents
      const cleanedUsername = username.trim();
      let updated = [cleanedUsername, ...recents.filter(u => u.toLowerCase() !== cleanedUsername.toLowerCase())];
      updated = updated.slice(0, 5);
      localStorage.setItem('gh_recents', JSON.stringify(updated));
      
      // Navigate to dashboard
      navigate(`/user/${cleanedUsername}`);
    }
  };

  const handleRecentClick = (user) => {
    navigate(`/user/${user}`);
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl" />

      <div className="w-full max-w-xl text-center space-y-8 z-10">
        
        {/* Animated Brand Header */}
        <div className="space-y-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 shadow-xl shadow-indigo-500/25 mx-auto"
          >
            <Github className="h-11 w-11 text-white" />
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="space-y-2"
          >
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Analyze <span className="text-gradient-indigo-purple">GitHub Profiles</span>
            </h1>
            <p className="text-sm md:text-base text-gray-400 max-w-md mx-auto leading-relaxed">
              Unveil detailed metrics, repository analytics, language breakdowns, and interactive contribution activities instantly.
            </p>
          </motion.div>
        </div>

        {/* Search Box */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="glass-panel p-6 rounded-3xl border border-white/10 glow-indigo"
        >
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Enter GitHub username (e.g. torvalds)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-12 rounded-xl pl-11 pr-4 bg-white/5 border border-white/10 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm text-white placeholder-gray-500 transition-all font-medium"
                required
              />
              <Search className="absolute left-4 top-4 h-4.5 w-4.5 text-gray-400" />
            </div>
            
            <button
              type="submit"
              className="ml-3 h-12 px-5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-sm font-bold text-white rounded-xl shadow-lg shadow-indigo-500/25 transition-all flex items-center gap-1.5 cursor-pointer hover:translate-x-0.5"
            >
              Analyze
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Token Status Info */}
          <div className="mt-4 flex items-center justify-between text-xs text-gray-400 border-t border-white/5 pt-4">
            <div className="flex items-center gap-1.5">
              <Key className="h-3.5 w-3.5 text-indigo-400" />
              <span>API Rate Limits</span>
            </div>
            {hasToken ? (
              <span className="flex items-center gap-1 text-emerald-400 font-semibold bg-emerald-500/5 px-2 py-0.5 rounded-full border border-emerald-500/10">
                <CheckCircle className="h-3 w-3" /> Token Active (5000 req/hr)
              </span>
            ) : (
              <span className="text-gray-500 italic">Unauthenticated (60 req/hr)</span>
            )}
          </div>
        </motion.div>

        {/* Recent Searches panel */}
        {recents.length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="space-y-3"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center justify-center gap-1.5">
              <History className="h-3.5 w-3.5" /> Recent Insights
            </h3>
            
            <div className="flex flex-wrap items-center justify-center gap-2">
              {recents.map((user) => (
                <button
                  key={user}
                  onClick={() => handleRecentClick(user)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-500/30 text-xs font-medium text-gray-300 hover:text-white cursor-pointer transition-all"
                >
                  <img 
                    src={`https://github.com/${user}.png?size=40`}
                    alt={user}
                    className="h-4.5 w-4.5 rounded-md object-cover border border-white/10 shrink-0"
                    onError={(e) => {
                      e.target.onerror = null; 
                      e.target.src = "https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png";
                    }}
                  />
                  <span>{user}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
