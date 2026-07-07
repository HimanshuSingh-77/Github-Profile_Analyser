# GitInsight - GitHub Profile Analyzer

GitInsight is a modern, responsive web application built with **React**, **Vite**, and **Tailwind CSS**. It enables users to search for any GitHub profile and get visual analytics, repository details, contribution graphs, and language usage charts.

---

## 🚀 Key Features

* **Instant Search & History:** Quickly look up any GitHub username, with a history of recent searches stored locally for quick access.
* **Comprehensive Profile Summary:** View key user metrics including followers, following, total repositories, public gists, location, and bio at a glance.
* **Interactive Data Visualization:**
  * **Language Distribution:** Interactive charts showing the percentage distribution of languages used across all repositories.
  * **Repository Insights:** Clean lists of repositories sortable by creation date, star count, forks, and size.
  * **Top Starred & Forked Repos:** Visual bar graphs ranking your most popular repositories.
* **Contribution Calendar:** 
  * Unlocks a detailed 1-year contribution calendar (matching GitHub's contribution grid) via the **GraphQL API** when an access token is provided.
  * Dynamically falls back to a 90-day activity map reconstructed from public event histories when running unauthenticated.
* **Personal Access Token (PAT) Integration:** A secure client-side setup that saves your PAT locally in `localStorage` to lift the API request limit from 60 requests/hour to 5,000 requests/hour.
* **Smooth Glassmorphism UI:** Premium styling featuring fluid transitions (powered by Framer Motion) and fully responsive layouts.

---

## 🛠️ Technology Stack

* **Frontend Library:** [React 19](https://react.dev/)
* **Build Tool:** [Vite 8](https://vite.dev/)
* **CSS & Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
* **Routing:** [React Router DOM v7](https://reactrouter.com/)
* **HTTP Client:** [Axios](https://axios-http.com/)
* **Charts:** [Recharts](https://recharts.org/)
* **Animations:** [Framer Motion v12](https://www.framer.com/motion/)
* **Icons:** [Lucide React](https://lucide.dev/)
* **Linter:** [Oxlint](https://oxc.rs/docs/guide/usage/linter.html)

---

## 📦 Installation & Getting Started

Follow these steps to run the project locally on your machine:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18 or higher is recommended).

### Steps
1. **Clone or Download the Project:**
   ```bash
   git clone <repository-url>
   cd start
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

4. **Optional: Add GitHub Personal Access Token:**
   * To prevent hitting GitHub's API rate limits, click **"Configure Token"** in the top-right corner of the navigation bar.
   * Paste your GitHub PAT (no special scopes are needed for public profiles) and click **"Save & Reload"**.

---

## ⚙️ Development Scripts

* `npm run dev`: Runs the local development server with Hot Module Replacement (HMR).
* `npm run build`: Compiles and optimizes the project into static assets inside the `/dist` directory for production deployment.
* `npm run preview`: Previews your production build locally.
* `npm run lint`: Runs Oxlint to inspect and clean the codebase.
