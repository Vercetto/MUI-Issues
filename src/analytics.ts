// Cálculos sobre los issues. Todas las funciones reciben el array de issues
// como parámetro y no modifican nada: así React puede recalcular cuando cambian.
//
// `until` es la fecha de descarga de los datos. Se usa en lugar de la fecha de hoy
// porque los datos no se actualizan solos y las cifras cambiarían cada día.

import type { Issue, Ranking } from "./types";

export const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Cantidad de tickets
export function getTotalIssues(issues: Issue[]): number {
  return issues.length;
}

// Tickets abiertos
export function getOpenIssues(issues: Issue[]): Issue[] {
  return issues.filter((issue) => issue.state === "open");
}

// Tickets cerrados
export function getClosedIssues(issues: Issue[]): Issue[] {
  return issues.filter((issue) => issue.state === "closed");
}

// Tickets creados en un año concreto
export function getIssuesByYear(issues: Issue[], year: number): Issue[] {
  return issues.filter((issue) => new Date(issue.created_at).getFullYear() === year);
}

// Tickets por etiqueta (sin distinguir mayúsculas/minúsculas)
export function getIssuesByLabel(issues: Issue[], label: string): Issue[] {
  const wanted = label.toLowerCase();
  return issues.filter((issue) =>
    issue.labels.some((l) => l.name.toLowerCase() === wanted)
  );
}

// Tickets por creador (login de GitHub)
export function getIssuesByUser(issues: Issue[], user: string): Issue[] {
  const wanted = user.toLowerCase();
  return issues.filter((issue) => issue.user?.login.toLowerCase() === wanted);
}

// Buscar por título (contiene el texto, sin distinguir mayúsculas/minúsculas)
export function searchIssues(issues: Issue[], text: string): Issue[] {
  const wanted = text.trim().toLowerCase();
  if (!wanted) return issues;
  return issues.filter((issue) => issue.title.toLowerCase().includes(wanted));
}

export interface PeriodComparison {
  current: number; // últimos 30 días
  previous: number; // los 30 días anteriores a esos
}

// Cuenta los tickets creados (o cerrados) en los 30 días previos a `until` y en
// los 30 anteriores.
export function compareLast30Days(
  issues: Issue[],
  field: "created_at" | "closed_at",
  until: Date
): PeriodComparison {
  const end = until.getTime();
  const middle = end - 30 * MS_PER_DAY;
  const start = end - 60 * MS_PER_DAY;

  const result: PeriodComparison = { current: 0, previous: 0 };
  for (const issue of issues) {
    const value = issue[field];
    if (!value) continue;
    const time = new Date(value).getTime();
    if (time > middle && time <= end) result.current++;
    else if (time > start && time <= middle) result.previous++;
  }
  return result;
}

// Días que tardó en cerrarse un issue (null si sigue abierto)
export function getResolutionDays(issue: Issue): number | null {
  if (!issue.closed_at) return null;
  return (
    (new Date(issue.closed_at).getTime() - new Date(issue.created_at).getTime()) /
    MS_PER_DAY
  );
}

// Tiempo promedio de resolución, en días
export function getAverageResolutionTime(issues: Issue[]): number {
  const days = issues
    .map(getResolutionDays)
    .filter((d): d is number => d !== null);
  if (days.length === 0) return 0;
  return days.reduce((total, d) => total + d, 0) / days.length;
}

// Cuenta cuántas veces aparece cada clave y devuelve las `limit` más frecuentes
function topN(keys: string[], limit: number): Ranking {
  const counts: Record<string, number> = {};
  for (const key of keys) {
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

// Etiquetas más usadas
export function getMostUsedLabels(issues: Issue[], limit = 5): Ranking {
  return topN(
    issues.flatMap((issue) => issue.labels.map((l) => l.name)),
    limit
  );
}

// Usuarios con más tickets (opcionalmente sin contar bots)
export function getTopUsers(issues: Issue[], limit = 5, excludeBots = false): Ranking {
  return topN(
    issues
      .filter((issue) => !(excludeBots && issue.user?.type === "Bot"))
      .map((issue) => issue.user?.login)
      .filter((login): login is string => login !== undefined),
    limit
  );
}

// Todas las etiquetas distintas, ordenadas alfabéticamente
export function getAllLabels(issues: Issue[]): string[] {
  return [...new Set(issues.flatMap((i) => i.labels.map((l) => l.name)))].sort(
    (a, b) => a.localeCompare(b)
  );
}

// Todos los creadores distintos, ordenados alfabéticamente
export function getAllUsers(issues: Issue[]): string[] {
  return [
    ...new Set(
      issues.map((i) => i.user?.login).filter((u): u is string => u !== undefined)
    ),
  ].sort((a, b) => a.localeCompare(b));
}

export interface TimelinePoint {
  date: Date;
  created: number;
  closed: number;
}

// Issues creados y cerrados por día (o por semana si el rango es largo)
export function getActivityTimeline(issues: Issue[], until: Date): TimelinePoint[] {
  if (issues.length === 0) return [];

  const created = issues.map((i) => new Date(i.created_at).getTime());
  const first = Math.min(...created);
  const last = until.getTime();
  const bucketDays = (last - first) / MS_PER_DAY > 90 ? 7 : 1;
  const bucketMs = bucketDays * MS_PER_DAY;

  // Empezamos a medianoche del primer día
  const start = new Date(first);
  start.setHours(0, 0, 0, 0);
  const count = Math.floor((last - start.getTime()) / bucketMs) + 1;

  const points: TimelinePoint[] = Array.from({ length: count }, (_, i) => ({
    date: new Date(start.getTime() + i * bucketMs),
    created: 0,
    closed: 0,
  }));
  const indexOf = (iso: string) =>
    Math.floor((new Date(iso).getTime() - start.getTime()) / bucketMs);

  for (const issue of issues) {
    // Durante la descarga puede entrar algún ticket posterior al último periodo
    const createdPoint = points[indexOf(issue.created_at)];
    if (createdPoint) createdPoint.created++;
    const closedPoint = issue.closed_at ? points[indexOf(issue.closed_at)] : undefined;
    if (closedPoint) closedPoint.closed++;
  }
  return points;
}

export interface AgePeriod {
  label: string;
  count: number;
}

// Tickets que siguen abiertos, agrupados por los días que llevan abiertos.
// Cada ticket cuenta en un solo periodo, así que la suma es el total de abiertos.
export function getOpenIssuesByAge(issues: Issue[], until: Date): AgePeriod[] {
  const periods = [
    { label: "0–7 d", maxDays: 7, count: 0 },
    { label: "8–30 d", maxDays: 30, count: 0 },
    { label: "31–90 d", maxDays: 90, count: 0 },
    { label: "91–360 d", maxDays: 360, count: 0 },
    { label: "360+ d", maxDays: Infinity, count: 0 },
  ];

  for (const issue of getOpenIssues(issues)) {
    const age = Math.floor((until.getTime() - new Date(issue.created_at).getTime()) / MS_PER_DAY);
    const period = periods.find((p) => age <= p.maxDays);
    if (period) period.count++;
  }
  return periods.map(({ label, count }) => ({ label, count }));
}

export interface BacklogPoint {
  date: Date; // fin de la semana (domingo), o la fecha de descarga en la semana en curso
  open: number; // tickets abiertos al final de la semana
  averageDays: number | null; // días promedio de los cerrados esa semana (null si no hubo)
}

// Lunes a las 00:00 de la semana a la que pertenece la fecha
function startOfWeek(date: Date): Date {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

// Stock de tickets abiertos y tiempo promedio de resolución, semana a semana.
// GitHub solo da el último cierre, así que las reaperturas no se reflejan.
export function getWeeklyBacklog(issues: Issue[], until: Date): BacklogPoint[] {
  if (issues.length === 0) return [];

  const first = issues.reduce(
    (min, i) => Math.min(min, new Date(i.created_at).getTime()),
    Infinity
  );
  const firstMonday = startOfWeek(new Date(first));
  // round() absorbe la hora de diferencia de los cambios de horario
  const weekOf = (date: Date) =>
    Math.round((startOfWeek(date).getTime() - firstMonday.getTime()) / (7 * MS_PER_DAY));

  const weeks = Array.from({ length: weekOf(until) + 1 }, () => ({
    created: 0,
    closed: 0,
    totalDays: 0,
  }));
  for (const issue of issues) {
    const createdWeek = weeks[weekOf(new Date(issue.created_at))];
    if (createdWeek) createdWeek.created++;

    const days = getResolutionDays(issue);
    if (issue.closed_at && days !== null) {
      const closedWeek = weeks[weekOf(new Date(issue.closed_at))];
      if (closedWeek) {
        closedWeek.closed++;
        closedWeek.totalDays += days;
      }
    }
  }

  let open = 0;
  return weeks.map((week, i) => {
    open += week.created - week.closed;
    const sunday = new Date(firstMonday);
    sunday.setDate(sunday.getDate() + i * 7 + 6);
    return {
      date: sunday < until ? sunday : until,
      open,
      averageDays: week.closed > 0 ? week.totalDays / week.closed : null,
    };
  });
}
