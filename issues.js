const API_URL =
  "https://api.github.com/repos/mui/material-ui/issues";

// Sin token, GitHub solo permite 60 peticiones por hora, así que limitamos
// las páginas (100 elementos cada una). Con GITHUB_TOKEN se descarga todo.
const MAX_PAGES = process.env.GITHUB_TOKEN ? Infinity : 10;

// Aquí se guardan los issues descargados; los cálculos trabajan sobre este array
let issues = [];

async function getIssues() {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  // state=all: necesitamos abiertos Y cerrados para los cálculos
  let url = `${API_URL}?state=all&per_page=100`;
  let pages = 0;
  issues = [];

  try {
    while (url && pages < MAX_PAGES) {
      // 1. Realizar una petición fetch()
      const response = await fetch(url, { headers });
      pages++;

      if (!response.ok) {
        const remaining = response.headers.get("x-ratelimit-remaining");
        throw new Error(
          `HTTP ${response.status} ${response.statusText}` +
            (remaining === "0" ? " (límite de peticiones alcanzado)" : "")
        );
      }

      // 2. Convertir la respuesta a JSON
      const page = await response.json();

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
    console.error("Error al obtener los issues:", error.message);
  }

  return issues;
}

// ---------- Cálculos ----------

// Cantidad de tickets
function getTotalIssues() {
  return issues.length;
}

// Tickets abiertos
function getOpenIssues() {
  return issues.filter((issue) => issue.state === "open");
}

// Tickets cerrados
function getClosedIssues() {
  return issues.filter((issue) => issue.state === "closed");
}

// Tickets por etiqueta (sin distinguir mayúsculas/minúsculas)
function getIssuesByLabel(label) {
  const wanted = label.toLowerCase();
  return issues.filter((issue) =>
    issue.labels.some((l) => l.name.toLowerCase() === wanted)
  );
}

// Tickets por creador (login de GitHub)
function getIssuesByUser(user) {
  const wanted = user.toLowerCase();
  return issues.filter((issue) => issue.user?.login.toLowerCase() === wanted);
}

// Buscar por título (contiene el texto, sin distinguir mayúsculas/minúsculas)
function searchIssues(text) {
  const wanted = text.toLowerCase();
  return issues.filter((issue) => issue.title.toLowerCase().includes(wanted));
}

// porcentaje de tickets abiertos
function getOpenPercentage(issues) {

  const openIssues = issues.filter(
    issue => issue.state === "open"
  );
  
  return (openIssues.length / issues.length) * 100;
  
}

// tickets cerrados el ultimo mes
function getClosedLastMonth(issues) {

  const today = new Date();

  const lastMonth = new Date();
  lastMonth.setDate(today.getDate() - 30);

  const closedIssues = issues.filter(issue => {

    if (!issue.closed_at) return false;

    const closedDate = new Date(issue.closed_at);

    return closedDate >= lastMonth &&
           closedDate <= today;

  });

  return closedIssues.length;

}

//etiquetas mas usadas
function getMostUsedLabels(issues) {

  const labelCounts = {};
  
  issues.forEach(issue => {
  
    issue.labels.forEach(label => {
  
        const name = label.name;
  
        if (labelCounts[name]) {
          labelCounts[name]++;
        } else {
          labelCounts[name] = 1;
        }
  
      });
  
    });
  
    return Object.entries(labelCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  
  }

  //usuario con mas tickets
  function getTopUsers(issues) {

    const userCounts = {};
  
    issues.forEach(issue => {
  
      const username = issue.user.login;
  
      if (userCounts[username]) {
        userCounts[username]++;
      } else {
        userCounts[username] = 1;
      }
  
    });
  
    return Object.entries(userCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  
  }

//tiempo promedio de respuesta 

function getAverageResolutionTime(issues) {

    const closedIssues = issues.filter(
      issue => issue.state === "closed" &&
               issue.closed_at !== null
    );
  
    if (closedIssues.length === 0) return 0;
  
    const totalDays = closedIssues.reduce(
      (total, issue) => {
  
        const created = new Date(issue.created_at);
        const closed = new Date(issue.closed_at);
  
        const difference = closed - created;
  
        const days = difference / (1000 * 60 * 60 * 24);
  
        return total + days;
  
      },
      0
    );
  
    return totalDays / closedIssues.length;
  
  }

// ---------- Programa principal ----------

async function main() {
  await getIssues();

  // 3. Mostrar los resultados en consola
  console.log("Total de tickets:", getTotalIssues());
  console.log("Tickets abiertos:", getOpenIssues().length);
  console.log("Tickets cerrados:", getClosedIssues().length);
  console.log("Con etiqueta 'type: bug':", getIssuesByLabel("type: bug").length);
  console.log("Creados por 'oliviertassinari':", getIssuesByUser("oliviertassinari").length);
  console.log("Título contiene 'Button':", searchIssues("Button").length);
  console.log("Abiertos (%):", getOpenPercentage(issues));
  console.log("Cerrados últimos 30 días:", getClosedLastMonth(issues));
  console.log("Etiquetas frecuentes:",getMostUsedLabels(issues));
  console.log("Usuarios principales:",getTopUsers(issues));
  console.log("Tiempo promedio resolución:", getAverageResolutionTime(issues).toFixed(1), "días");
}

main();
