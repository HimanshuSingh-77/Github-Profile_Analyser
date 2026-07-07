import { useState, useEffect } from 'react';
import { 
  fetchUserProfile, 
  fetchUserRepos, 
  fetchUserEvents, 
  fetchGraphQLContributions,
  getStoredToken
} from '../services/githubService';

export const useGitHubData = (username) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rateLimitExceeded, setRateLimitExceeded] = useState(false);
  const [invalidToken, setInvalidToken] = useState(false);

  useEffect(() => {
    if (!username) {
      setData(null);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError(null);
      setRateLimitExceeded(false);
      setInvalidToken(false);

      try {
        // 1. Fetch User Profile
        const profile = await fetchUserProfile(username);

        // 2. Fetch User Repositories
        const repos = await fetchUserRepos(username);

        // 3. Fetch Contributions
        let contributions = null;
        let contributionSource = 'graphql';
        const hasToken = !!getStoredToken();

        if (hasToken) {
          try {
            contributions = await fetchGraphQLContributions(username);
          } catch (gqlErr) {
            console.warn('GraphQL contributions fetch failed, falling back to public events:', gqlErr);
            contributionSource = 'fallback-events';
          }
        } else {
          contributionSource = 'fallback-events';
        }

        if (contributionSource === 'fallback-events') {
          // Build fallback contribution calendar from public events
          const events = await fetchUserEvents(username);
          contributions = generateFallbackCalendar(events);
        }

        // 4. Compute Statistics
        const stats = computeStats(repos);

        setData({
          profile,
          repos,
          contributions,
          contributionSource,
          stats,
        });
      } catch (err) {
        console.error('Error fetching GitHub data:', err);
        if (err.response && err.response.status === 403 && err.response.headers['x-ratelimit-remaining'] === '0') {
          setRateLimitExceeded(true);
          setError('GitHub API rate limit exceeded. Please add a Personal Access Token in the settings (top-right) to bypass this.');
        } else if (err.response && err.response.status === 401) {
          setInvalidToken(true);
          setError('Invalid or expired GitHub Personal Access Token. Please reconfigure or remove your token and try again.');
        } else if (err.response && err.response.status === 404) {
          setError('GitHub user not found. Please verify the username and try again.');
        } else {
          setError(err.message || 'An error occurred while loading profile data.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [username]);

  return { data, loading, error, rateLimitExceeded, invalidToken };
};

// Compute profile metrics & language distributions
const computeStats = (repos) => {
  const languages = {};
  let totalStars = 0;
  let totalForks = 0;
  let totalSize = 0;
  let hasLanguagesCount = 0;

  repos.forEach((repo) => {
    totalStars += repo.stargazers_count;
    totalForks += repo.forks_count;
    totalSize += repo.size; // in KB

    if (repo.language) {
      languages[repo.language] = (languages[repo.language] || 0) + 1;
      hasLanguagesCount++;
    }
  });

  // Convert languages to array format suitable for charts
  const languageData = Object.keys(languages).map((lang) => ({
    name: lang,
    value: languages[lang],
    percentage: hasLanguagesCount > 0 ? parseFloat(((languages[lang] / hasLanguagesCount) * 100).toFixed(1)) : 0,
  })).sort((a, b) => b.value - a.value);

  // Top repositories by stars
  const topStarred = [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 10);

  // Top repositories by forks
  const topForked = [...repos]
    .sort((a, b) => b.forks_count - a.forks_count)
    .slice(0, 10);

  return {
    totalStars,
    totalForks,
    totalSize,
    averageStars: repos.length > 0 ? parseFloat((totalStars / repos.length).toFixed(1)) : 0,
    languageData,
    topStarred,
    topForked,
  };
};

// Fallback: Generate a 90-day contribution graph calendar from public events
const generateFallbackCalendar = (events) => {
  const daysMap = {};
  const today = new Date();
  
  // Initialize map with last 90 days of 0 contribution count
  for (let i = 90; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    daysMap[dateStr] = {
      date: dateStr,
      contributionCount: 0,
      color: '#ebedf0', // standard empty color
    };
  }

  // Populate map with contributions from public events
  events.forEach((event) => {
    if (!event.created_at) return;
    const dateStr = event.created_at.split('T')[0];
    
    if (daysMap[dateStr] !== undefined) {
      let weight = 1;
      // Assign weight based on activity type
      switch (event.type) {
        case 'PushEvent':
          weight = event.payload && event.payload.commits ? event.payload.commits.length : 1;
          break;
        case 'PullRequestEvent':
          weight = 2;
          break;
        case 'IssuesEvent':
          weight = 2;
          break;
        case 'IssueCommentEvent':
        case 'CommitCommentEvent':
        case 'PullRequestReviewEvent':
        case 'PullRequestReviewCommentEvent':
          weight = 1;
          break;
        case 'CreateEvent':
        case 'ForkEvent':
          weight = 1.5;
          break;
        default:
          weight = 1;
          break;
      }
      daysMap[dateStr].contributionCount += weight;
    }
  });

  // Calculate colors based on activity levels
  Object.keys(daysMap).forEach((dateStr) => {
    const count = daysMap[dateStr].contributionCount;
    let color = '#171b21'; // Default dark mode empty color
    if (count > 0 && count <= 2) color = '#0e4429';
    else if (count > 2 && count <= 5) color = '#006d32';
    else if (count > 5 && count <= 9) color = '#26a641';
    else if (count > 9) color = '#39d353';
    
    daysMap[dateStr].color = color;
  });

  // Sort dates
  const sortedDates = Object.keys(daysMap)
    .sort()
    .map(dateStr => daysMap[dateStr]);

  // Group into weeks (7 days each)
  const weeks = [];
  let currentWeek = [];

  sortedDates.forEach((day, index) => {
    currentWeek.push(day);
    if (currentWeek.length === 7 || index === sortedDates.length - 1) {
      weeks.push({ contributionDays: currentWeek });
      currentWeek = [];
    }
  });

  const totalContributions = events.length; // Approximate total contributions

  return {
    totalContributions,
    weeks,
  };
};
