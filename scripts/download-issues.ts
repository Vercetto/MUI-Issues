// Descarga los issues de GitHub y los guarda en public/issues.json
// para que el dashboard los lea sin consumir el límite de peticiones.
//
//   npm run download
//   GITHUB_TOKEN=ghp_xxx npm run download   (descarga todo)

import { mkdir, writeFile } from "node:fs/promises";
import type { Issue, IssuesData } from "../src/types";

const REPO = "mui/material-ui";
const API_URL = `https://api.github.com/repos/${REPO}/issues`;
const OUTPUT = new URL("../public/issues.json", import.meta.url);

// Sin token, GitHub solo permite 60 peticiones por hora
const MAX_PAGES = process.env.GITHUB_TOKEN ? Infinity : 10;

// Lo que devuelve la API (más campos de los que guardamos)
interface ApiIssue extends Issue {
  pull_request?: unknown;
}

async function downloadIssues(): Promise<IssuesData> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const issues: Issue[] = [];
  let url: string | null = `${API_URL}?state=all&per_page=100`;
  let pages = 0;

  while (url && pages < MAX_PAGES) {
    const response: Response = await fetch(url, { headers });
    pages++;

    if (!response.ok) {
      const remaining = response.headers.get("x-ratelimit-remaining");
      throw new Error(
        `HTTP ${response.status} ${response.statusText}` +
          (remaining === "0" ? " (límite de peticiones alcanzado)" : "")
      );
    }

    const page = (await response.json()) as ApiIssue[];

    // Descartamos pull requests y guardamos solo los campos necesarios
    for (const item of page) {
      if (item.pull_request) continue;
      issues.push({
        number: item.number,
        title: item.title,
        state: item.state,
        html_url: item.html_url,
        labels: item.labels.map(({ name, color }) => ({ name, color })),
        user: item.user
          ? { login: item.user.login, type: item.user.type, avatar_url: item.user.avatar_url }
          : null,
        comments: item.comments,
        created_at: item.created_at,
        closed_at: item.closed_at,
      });
    }
    process.stdout.write(`\rPágina ${pages} · ${issues.length} issues`);

    const link = response.headers.get("link") ?? "";
    const next = link.match(/<([^>]+)>;\s*rel="next"/);
    url = next ? next[1] : null;
  }
  process.stdout.write("\n");

  if (url) {
    console.warn(
      `Aviso: se descargaron solo ${pages} páginas (usa GITHUB_TOKEN para traer todo).`
    );
  }

  return {
    repo: REPO,
    fetchedAt: new Date().toISOString(),
    pages,
    complete: url === null,
    issues,
  };
}

try {
  const data = await downloadIssues();
  await mkdir(new URL(".", OUTPUT), { recursive: true });
  await writeFile(OUTPUT, JSON.stringify(data));
  console.log(`Guardados ${data.issues.length} issues en public/issues.json`);
} catch (error) {
  console.error("Error al descargar:", error instanceof Error ? error.message : error);
  process.exit(1);
}
