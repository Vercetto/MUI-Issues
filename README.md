# MUI Issues Dashboard

Interactive dashboard that analyzes the GitHub issues of
[mui/material-ui](https://github.com/mui/material-ui): weekly backlog, resolution
time, ticket age, labels and top authors.

Built with React, TypeScript, Vite, Material UI, MUI X Charts and MUI X Data Grid.
This is an independent project, not affiliated with MUI.

## Run locally

Requires Node.js 18 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Update the data

The dashboard reads a snapshot stored in `public/issues.json`. To refresh it:

```bash
GITHUB_TOKEN=your_token npm run download
```

Without a token, only the 10 most recent pages are downloaded because of GitHub's
rate limit. Never commit your token.

## Project structure

| Path | Contents |
|---|---|
| `src/analytics.ts` | Metric calculations |
| `src/components/` | Charts, table and cards |
| `scripts/download-issues.ts` | Downloads the issues from the GitHub API |
| `.github/workflows/deploy.yml` | Publishes to GitHub Pages on every push to `main` |
| `issues.js`, `issues.ts` | Earlier command-line versions of the analysis |
