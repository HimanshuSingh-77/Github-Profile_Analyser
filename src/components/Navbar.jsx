import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Key, Search, CheckCircle, X, Info, Settings } from 'lucide-react';
import { Github } from './icons';
import { motion, AnimatePresence } from 'framer-motion';
import { getStoredToken, setStoredToken } from '../services/githubService';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [navSearch, setNavSearch] = useState('');
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    setHasToken(!!token);
    setTokenInput(token);

    const handleOpenModal = () => {
      setIsTokenModalOpen(true);
    };

    window.addEventListener('open-github-token-modal', handleOpenModal);
    return () => {
      window.removeEventListener('open-github-token-modal', handleOpenModal);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (navSearch.trim()) {
      navigate(`/user/${navSearch.trim()}`);
      setNavSearch('');
    }
  };

  const handleSaveToken = () => {
    setStoredToken(tokenInput);
    setHasToken(!!tokenInput.trim());
    setIsTokenModalOpen(false);
    // Refresh page to trigger data refetch with new token
    window.location.reload();
  };

  const handleRemoveToken = () => {
    setStoredToken('');
    setTokenInput('');
    setHasToken(false);
    setIsTokenModalOpen(false);
    window.location.reload();
  };

  const showNavbarSearch = location.pathname !== '/';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 glass-panel backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-3 group">
          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 shadow-md group-hover:from-indigo-400 group-hover:to-purple-500"
          >
            <Github className="h-6 w-6 text-white" />
          </motion.div>
          <span className="hidden text-xl font-bold tracking-tight text-white sm:block">
            Git<span className="text-indigo-400">Insight</span>
          </span>
        </Link>

        {/* Navbar Search (hidden on Home page) */}
        {showNavbarSearch && (
          <form onSubmit={handleSearchSubmit} className="relative flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search username..."
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                className="w-full h-9 rounded-lg pl-9 pr-4 bg-white/5 border border-white/10 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 text-sm text-gray-200 placeholder-gray-400 transition-all"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>
          </form>
        )}

        {/* Actions */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsTokenModalOpen(true)}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-all ${
              hasToken
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
            }`}
          >
            <Key className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {hasToken ? 'Token Active' : 'Configure Token'}
            </span>
          </button>
        </div>
      </div>

      {/* Access Token Configuration Modal */}
      <AnimatePresence>
        {isTokenModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0f1422] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center space-x-2.5">
                  <Settings className="h-5 w-5 text-indigo-400" />
                  <h3 className="text-lg font-semibold text-white">GitHub API Token</h3>
                </div>
                <button
                  onClick={() => setIsTokenModalOpen(false)}
                  className="rounded-lg p-1 text-gray-400 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div className="rounded-lg bg-indigo-500/5 p-3.5 border border-indigo-500/10">
                  <div className="flex space-x-2">
                    <Info className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                    <p className="text-xs leading-relaxed text-gray-300">
                      GitHub limits unauthenticated API requests to 60 per hour. 
                      Adding a <strong>Personal Access Token (classic or fine-grained)</strong> increases this to 5,000 per hour and unlocks full 1-year contribution charts.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    Personal Access Token (PAT)
                  </label>
                  <input
                    type="password"
                    placeholder="ghp_..."
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    className="w-full rounded-lg bg-white/5 border border-white/10 px-3.5 py-2 text-sm text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none transition-all"
                  />
                </div>

                <div className="flex space-x-2 text-[11px] text-gray-400 leading-relaxed">
                  <CheckCircle className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span>
                    Your token is stored locally on your device in <code className="text-indigo-300">localStorage</code>. 
                    It is never sent to any server other than directly to the official GitHub API.
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end space-x-3 border-t border-white/10 pt-4">
                {hasToken && (
                  <button
                    onClick={handleRemoveToken}
                    className="px-3.5 py-2 text-xs font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg cursor-pointer transition-all"
                  >
                    Remove Token
                  </button>
                )}
                <button
                  onClick={() => setIsTokenModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-medium text-gray-400 hover:text-white rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveToken}
                  className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 rounded-lg cursor-pointer transition-all shadow-lg shadow-indigo-500/20"
                >
                  Save & Reload
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
