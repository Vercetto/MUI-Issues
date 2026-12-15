// Solo los campos de la API de GitHub que usa el dashboard

export interface Label {
  name: string;
  color: string; // hexadecimal sin "#", p. ej. "d73a4a"
}

export interface User {
  login: string;
  type: string; // "User" o "Bot"
  avatar_url: string;
}

export interface Issue {
  number: number;
  title: string;
  state: "open" | "closed";
  html_url: string;
  labels: Label[];
  user: User | null;
  comments: number;
  created_at: string;
  closed_at: string | null;
}

// Contenido de public/issues.json (lo genera `npm run download`)
export interface IssuesData {
  repo: string;
  fetchedAt: string;
  pages: number;
  complete: boolean; // false si se cortó por el límite de páginas
  issues: Issue[];
}

// Par [nombre, cantidad], usado en los rankings
export type Ranking = [string, number][];
