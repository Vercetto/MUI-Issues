const API_URL = "https://api.github.com/repos/mui/material-ui/issues";

// Sin token, GitHub solo permite 60 peticiones por hora, así que limitamos
// las páginas (100 elementos cada una). Con GITHUB_TOKEN se descarga todo.
const MAX_PAGES: number = process.env.GITHUB_TOKEN ? Infinity : 10;

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// ---------- Tipos ----------
// Solo los campos de la API de GitHub que usamos

interface Label {
  name: string;
}

interface User {
  login: string;
  type: string; // "User" o "Bot"
}

interface Issue {
  number: number;
  title: string;
  state: "open" | "closed";
  labels: Label[];
  user: User | null;
  created_at: string;
  closed_at: string | null;
  pull_request?: unknown; // solo existe si el elemento es un pull request
}

// Par [nombre, cantidad], usado en los rankings
type Ranking = [string, number][];

// Aquí se guardan los issues descargados; los cálculos trabajan sobre este array
let issues: Issue[] = [];

async function getIssues(): Promise<Issue[]> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  // state=all: necesitamos abiertos Y cerrados para los cálculos
  let url: string | null = `${API_URL}?state=all&per_page=100`;
  let pages = 0;
  issues = [];

  try {
    while (url && pages < MAX_PAGES) {
      // 1. Realizar una petición fetch()
      const response: Response = await fetch(url, { headers });
      pages++;

      if (!response.ok) {
        const remaining = response.headers.get("x-ratelimit-remaining");
        throw new Error(
          `HTTP ${response.status} ${response.statusText}` +
            (remaining === "0" ? " (límite de peticiones alcanzado)" : "")
        );
      }

      // 2. Convertir la respuesta a JSON
      const page = (await response.json()) as Issue[];

      // El endpoint /issues también devuelve pull requests: los descartamos
      issues.push(...page.filter((item) => !item.pull_request));

      // Siguiente página, sacada de la cabecera Link (null si es la última)
      const link = response.headers.get("link") ?? "";
      const next = link.match(/<([^>]+)>;\s*rel="next"/);
      url = next ? next[1] : null;
    }

    if (url) {
      console.warn(
        `Aviso: se descargaron solo ${pages} páginas (usa GITHUB_TOKEN para traer todo).`
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error al obtener los issues:", message);
  }

  return issues;
}

// ---------- Cálculos ----------

// Cantidad de tickets
function getTotalIssues(): number {
  return issues.length;
}

// Tickets abiertos
function getOpenIssues(): Issue[] {
  return issues.filter((issue) => issue.state === "open");
}

// Tickets cerrados
function getClosedIssues(): Issue[] {
  return issues.filter((issue) => issue.state === "closed");
}

// Tickets por etiqueta (sin distinguir mayúsculas/minúsculas)
function getIssuesByLabel(label: string): Issue[] {
  const wanted = label.toLowerCase();
  return issues.filter((issue) =>
    issue.labels.some((l) => l.name.toLowerCase() === wanted)
  );
}

// Tickets por creador (login de GitHub)
function getIssuesByUser(user: string): Issue[] {
  const wanted = user.toLowerCase();
  return issues.filter((issue) => issue.user?.login.toLowerCase() === wanted);
}

// Buscar por título (contiene el texto, sin distinguir mayúsculas/minúsculas)
function searchIssues(text: string): Issue[] {
  const wanted = text.toLowerCase();
  return issues.filter((issue) => issue.title.toLowerCase().includes(wanted));
}

// Porcentaje de tickets abiertos
function getOpenPercentage(issues: Issue[]): number {
  if (issues.length === 0) return 0;
  const openIssues = issues.filter((issue) => issue.state === "open");
  return (openIssues.length / issues.length) * 100;
}

// Tickets cerrados en los últimos 30 días
function getClosedLastMonth(issues: Issue[]): number {
  const today = new Date();
  const lastMonth = new Date();
  lastMonth.setDate(today.getDate() - 30);

  return issues.filter((issue) => {
    if (!issue.closed_at) return false;
    const closedDate = new Date(issue.closed_at);
    return closedDate >= lastMonth && closedDate <= today;
  }).length;
}

// Cuenta cuántas veces aparece cada clave y devuelve las 5 más frecuentes
function topFive(keys: string[]): Ranking {
  const counts: Record<string, number> = {};
  for (const key of keys) {
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
}

// Etiquetas más usadas
function getMostUsedLabels(issues: Issue[]): Ranking {
  return topFive(issues.flatMap((issue) => issue.labels.map((l) => l.name)));
}

// Usuarios con más tickets
function getTopUsers(issues: Issue[]): Ranking {
  return topFive(
    issues
      .map((issue) => issue.user?.login)
      .filter((login): login is string => login !== undefined)
  );
}

// Tiempo promedio de resolución (de created_at a closed_at), en días
function getAverageResolutionTime(issues: Issue[]): number {
  const closedIssues = issues.filter(
    (issue): issue is Issue & { closed_at: string } =>
      issue.state === "closed" && issue.closed_at !== null
  );
  if (closedIssues.length === 0) return 0;

  const totalDays = closedIssues.reduce((total, issue) => {
    // getTime() convierte la fecha a milisegundos: TypeScript no permite
    // restar objetos Date directamente como hace JavaScript
    const difference =
      new Date(issue.closed_at).getTime() - new Date(issue.created_at).getTime();
    return total + difference / MS_PER_DAY;
  }, 0);

  return totalDays / closedIssues.length;
}

// ---------- Programa principal ----------

async function main(): Promise<void> {
  await getIssues();

  // 3. Mostrar los resultados en consola
  console.log("Total de tickets:", getTotalIssues());
  console.log("Tickets abiertos:", getOpenIssues().length);
  console.log("Tickets cerrados:", getClosedIssues().length);
  console.log("Con etiqueta 'type: bug':", getIssuesByLabel("type: bug").length);
  console.log("Creados por 'oliviertassinari':", getIssuesByUser("oliviertassinari").length);
  console.log("Título contiene 'Button':", searchIssues("Button").length);
  console.log("Abiertos (%):", getOpenPercentage(issues).toFixed(1));
  console.log("Cerrados últimos 30 días:", getClosedLastMonth(issues));
  console.log("Etiquetas frecuentes:", getMostUsedLabels(issues));
  console.log("Usuarios principales:", getTopUsers(issues));
  console.log("Tiempo promedio resolución:", getAverageResolutionTime(issues).toFixed(1), "días");
}

main();
