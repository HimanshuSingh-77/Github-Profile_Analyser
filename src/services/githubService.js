import axios from 'axios';

const TOKEN_KEY = 'gh_profile_analyzer_pat';

export const getStoredToken = () => {
  return localStorage.getItem(TOKEN_KEY) || '';
};

export const setStoredToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token.trim());
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

const getHeaders = () => {
  const token = getStoredToken();
  const headers = {
    Accept: 'application/vnd.github.v3+json',
  };
  if (token) {
    headers.Authorization = `token ${token}`;
  }
  return headers;
};

const api = axios.create({
  baseURL: 'https://api.github.com',
});

api.interceptors.request.use((config) => {
  config.headers = {
    ...config.headers,
    ...getHeaders(),
  };
  return config;
});

export const fetchUserProfile = async (username) => {
  const response = await api.get(`/users/${username}`);
  return response.data;
};

export const fetchUserRepos = async (username) => {
  let repos = [];
  let page = 1;
  let hasMore = true;
  
  // Retrieve up to 200 repos to have plenty of analytics data
  while (hasMore && page <= 2) {
    const response = await api.get(`/users/${username}/repos`, {
      params: {
        per_page: 100,
        page: page,
        type: 'all',
      },
    });
    
    repos = [...repos, ...response.data];
    if (response.data.length < 100) {
      hasMore = false;
    } else {
      page++;
    }
  }
  return repos;
};

export const fetchUserEvents = async (username) => {
  const response = await api.get(`/users/${username}/events`, {
    params: { per_page: 100 },
  });
  return response.data;
};

export const fetchGraphQLContributions = async (username) => {
  const token = getStoredToken();
  if (!token) {
    throw new Error('No Access Token provided for GraphQL');
  }

  const query = `
    query($username: String!) {
      user(login: $username) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
                color
              }
            }
          }
        }
      }
    }
  `;

  const response = await axios.post(
    'https://api.github.com/graphql',
    {
      query,
      variables: { username },
    },
    {
      headers: {
        Authorization: `bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (response.data.errors) {
    throw new Error(response.data.errors[0].message);
  }

  return response.data.data.user.contributionsCollection.contributionCalendar;
};
