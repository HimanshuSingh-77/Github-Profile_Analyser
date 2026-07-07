import React, { useState, useMemo } from 'react';
import { Search, Star, GitFork, HardDrive, Calendar, ArrowUpDown, ExternalLink, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Python: '#3572a5',
  Go: '#00add8',
  Rust: '#dea584',
  C: '#555555',
  'C++': '#f34b7d',
  'C#': '#178600',
  Java: '#b07219',
  Ruby: '#701516',
  PHP: '#4f5d95',
  Shell: '#89e051',
  Vue: '#41b883',
  Swift: '#f05138',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
};

const ITEMS_PER_PAGE = 6;

export default function RepoList({ repos }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('stars'); // 'stars' | 'forks' | 'size' | 'updated'
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [repoType, setRepoType] = useState('all'); // 'all' | 'sources' | 'forks'
  const [currentPage, setCurrentPage] = useState(1);

  // 1. Get unique list of languages from repos
  const languages = useMemo(() => {
    const langs = new Set();
    repos.forEach(repo => {
      if (repo.language) langs.add(repo.language);
    });
    return ['All', ...Array.from(langs).sort()];
  }, [repos]);

  // 2. Filter & Sort Repositories
  const filteredAndSortedRepos = useMemo(() => {
    let result = [...repos];

    // Filter by search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        repo => 
          repo.name.toLowerCase().includes(q) || 
          (repo.description && repo.description.toLowerCase().includes(q))
      );
    }

    // Filter by language
    if (selectedLanguage !== 'All') {
      result = result.filter(repo => repo.language === selectedLanguage);
    }

    // Filter by type
    if (repoType === 'sources') {
      result = result.filter(repo => !repo.fork);
    } else if (repoType === 'forks') {
      result = result.filter(repo => repo.fork);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'stars') {
        return b.stargazers_count - a.stargazers_count;
      } else if (sortBy === 'forks') {
        return b.forks_count - a.forks_count;
      } else if (sortBy === 'size') {
        return b.size - a.size;
      } else if (sortBy === 'updated') {
        return new Date(b.updated_at) - new Date(a.updated_at);
      }
      return 0;
    });

    return result;
  }, [repos, searchQuery, sortBy, selectedLanguage, repoType]);

  // 3. Paginate
  const paginatedRepos = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedRepos.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedRepos, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedRepos.length / ITEMS_PER_PAGE);

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortBy, selectedLanguage, repoType]);

  const formatSize = (kb) => {
    if (kb < 1024) return `${kb} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="w-full space-y-6">
      
      {/* Search & Filters Control Panel */}
      <div className="rounded-2xl glass-panel p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            Repositories ({filteredAndSortedRepos.length})
          </h3>
          
          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Search repositories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 rounded-lg pl-9 pr-4 bg-white/5 border border-white/10 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 text-sm text-gray-200 placeholder-gray-400 transition-all"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          
          {/* Sorting */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <ArrowUpDown className="h-3 w-3 text-indigo-400" /> Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full h-9 rounded-lg bg-white/5 border border-white/10 px-2.5 font-medium text-gray-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
            >
              <option value="stars" className="bg-[#111827]">Stars</option>
              <option value="forks" className="bg-[#111827]">Forks</option>
              <option value="size" className="bg-[#111827]">Size</option>
              <option value="updated" className="bg-[#111827]">Last Updated</option>
            </select>
          </div>

          {/* Languages */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <Filter className="h-3 w-3 text-indigo-400" /> Language
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full h-9 rounded-lg bg-white/5 border border-white/10 px-2.5 font-medium text-gray-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
            >
              {languages.map(lang => (
                <option key={lang} value={lang} className="bg-[#111827]">
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              Repository Type
            </label>
            <div className="flex bg-white/5 border border-white/10 rounded-lg p-0.5 h-9">
              {['all', 'sources', 'forks'].map(type => (
                <button
                  key={type}
                  onClick={() => setRepoType(type)}
                  className={`flex-1 h-full rounded-md text-[10px] font-semibold capitalize cursor-pointer transition-all ${
                    repoType === type
                      ? 'bg-indigo-500 text-white shadow-md'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Repositories Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {paginatedRepos.length > 0 ? (
            paginatedRepos.map((repo, idx) => (
              <motion.div
                key={repo.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl glass-panel glass-panel-hover p-5 flex flex-col justify-between h-48 border border-white/5 relative overflow-hidden"
              >
                {/* Upper Section */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-base font-bold text-white hover:text-indigo-400 transition-colors flex items-center gap-1.5 truncate max-w-[80%]"
                    >
                      {repo.name}
                      <ExternalLink className="h-3 w-3 opacity-40 shrink-0" />
                    </a>
                    
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      repo.fork
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    }`}>
                      {repo.fork ? 'Fork' : 'Source'}
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">
                    {repo.description || <span className="italic text-gray-500">No description provided.</span>}
                  </p>
                </div>

                {/* Lower Section (Metrics & Lang) */}
                <div className="flex items-center justify-between pt-4 border-t border-white/5 text-[11px] text-gray-400">
                  <div className="flex items-center gap-3">
                    {repo.language && (
                      <div className="flex items-center gap-1.5">
                        <span 
                          className="h-2.5 w-2.5 rounded-full border border-white/5 shrink-0"
                          style={{ backgroundColor: LANGUAGE_COLORS[repo.language] || '#9ca3af' }}
                        />
                        <span>{repo.language}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 text-amber-400" />
                      <span>{repo.stargazers_count}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <GitFork className="h-3.5 w-3.5 text-indigo-400" />
                      <span>{repo.forks_count}</span>
                    </div>

                    <div className="hidden sm:flex items-center gap-1">
                      <HardDrive className="h-3.5 w-3.5 text-cyan-400" />
                      <span>{formatSize(repo.size)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-gray-500">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(repo.updated_at)}</span>
                  </div>
                </div>

              </motion.div>
            ))
          ) : (
            <div className="col-span-2 text-center py-12 rounded-2xl glass-panel border border-dashed border-white/10">
              <p className="text-sm text-gray-400">No repositories found matching the search criteria.</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-white/5 pt-4">
          <p className="text-xs text-gray-400">
            Showing Page <span className="font-semibold text-gray-200">{currentPage}</span> of <span className="font-semibold text-gray-200">{totalPages}</span>
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-gray-300 disabled:opacity-30 disabled:pointer-events-none hover:bg-white/10 hover:text-white cursor-pointer transition-all"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-gray-300 disabled:opacity-30 disabled:pointer-events-none hover:bg-white/10 hover:text-white cursor-pointer transition-all"
            >
              Next
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
