import { useEffect, useMemo, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import TimerOutlinedIcon from "@mui/icons-material/TimerOutlined";
import {
  compareLast30Days,
  getAverageResolutionTime,
  getClosedIssues,
  getIssuesByYear,
  getOpenIssues,
  getTotalIssues,
} from "./analytics";
import type { IssuesData } from "./types";
import Header from "./components/Header";
import IssuesTable from "./components/IssuesTable";
import KpiCard from "./components/KpiCard";
import LabelsChart from "./components/LabelsChart";
import OpenByAgeChart from "./components/OpenByAgeChart";
import TopUsers from "./components/TopUsers";
import TrendsCard from "./components/TrendsCard";
import { dateTimeFormat, numberFormat } from "./format";

const FILTER_YEAR = 2026;

export default function App() {
  const [data, setData] = useState<IssuesData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [onlyYear, setOnlyYear] = useState(false);
  const repo = data?.repo ?? "mui/material-ui";

  // Issues que muestra todo el dashboard, con o sin el filtro por año
  const issues = useMemo(() => {
    if (!data) return [];
    return onlyYear ? getIssuesByYear(data.issues, FILTER_YEAR) : data.issues;
  }, [data, onlyYear]);

  // Tickets abiertos y cerrados en los últimos 30 días frente a los 30 anteriores
  const { opened, closed } = useMemo(() => {
    const until = new Date(data?.fetchedAt ?? Date.now());
    return {
      opened: compareLast30Days(issues, "created_at", until),
      closed: compareLast30Days(issues, "closed_at", until),
    };
  }, [issues, data]);

  // Cargamos el JSON generado por `npm run download`
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}issues.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<IssuesData>;
      })
      .then(setData)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Header repo={repo} />

      {/* Fondo con un resplandor azul suave, como en la portada de mui.com */}
      <Box
        sx={(t) => ({
          background: `radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0, 115, 230, 0.12), transparent)`,
          ...t.applyStyles("dark", {
            background: `radial-gradient(ellipse 80% 50% at 50% -10%, rgba(10, 132, 255, 0.22), transparent)`,
          }),
        })}
      >
        <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 9 }, pb: 5 }}>
          <Typography variant="overline" sx={{ color: "primary.main" }}>
            Dashboard
          </Typography>
          <Typography variant="h1" sx={{ mt: 1, mb: 2 }}>
            Issues in{" "}
            <Box
              component="span"
              sx={(t) => ({
                background: `linear-gradient(90deg, ${t.palette.primary.main} 0%, ${t.palette.primary.light} 100%)`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              })}
            >
              {repo}
            </Box>
          </Typography>
          <Typography variant="body1" sx={{ color: "text.secondary", fontSize: "1.0625rem" }}>
            Overview of the tickets downloaded from the GitHub API: status, activity, labels,
            authors and resolution time.
          </Typography>
          <Typography variant="body1" sx={{ color: "text.secondary", fontSize: "1.0625rem" }}>
            Much of the backlog is over a year old, so the “{FILTER_YEAR} tickets” button narrows
            the view to this year’s tickets to analyze the current status.
          </Typography>
          {data && (
            <Typography variant="body2" sx={{ color: "text.secondary", mt: 2 }}>
              Data as of {dateTimeFormat.format(new Date(data.fetchedAt))} · {data.pages} pages
            </Typography>
          )}
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ pb: 8 }}>
        {error && (
          <Alert severity="error" variant="outlined">
            Could not load <code>public/issues.json</code> ({error}). Run{" "}
            <code>npm run download</code> and reload the page.
          </Alert>
        )}

        {!data && !error && (
          <Box sx={{ display: "grid", placeItems: "center", py: 10 }}>
            <CircularProgress />
          </Box>
        )}

        {data && (
          <>
            {!data.complete && (
              <Alert severity="info" variant="outlined" sx={{ mb: 3 }}>
                This is a sample of the most recent issues ({data.pages} pages). To download
                all of them, run <code>GITHUB_TOKEN=… npm run download</code>.
              </Alert>
            )}

            <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
              <Button
                variant={onlyYear ? "contained" : "outlined"}
                startIcon={<CalendarMonthOutlinedIcon />}
                aria-pressed={onlyYear}
                onClick={() => setOnlyYear((active) => !active)}
              >
                {FILTER_YEAR} tickets
              </Button>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {onlyYear
                  ? `Showing only tickets created in ${FILTER_YEAR}. Click again to show all.`
                  : "Showing tickets from all years."}
              </Typography>
            </Box>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                <KpiCard
                  title="Total"
                  value={numberFormat.format(getTotalIssues(issues))}
                  caption="tickets"
                  icon={<InboxOutlinedIcon />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                <KpiCard
                  title="Open"
                  value={numberFormat.format(getOpenIssues(issues).length)}
                  caption="pending"
                  icon={<RadioButtonUncheckedRoundedIcon />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                <KpiCard
                  title="Closed"
                  value={numberFormat.format(getClosedIssues(issues).length)}
                  caption="resolved"
                  icon={<AssignmentTurnedInOutlinedIcon />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                <KpiCard
                  title="Last 30 days"
                  value={numberFormat.format(opened.current)}
                  comparison={opened}
                  caption="opened"
                  icon={<AddCircleOutlineRoundedIcon />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                <KpiCard
                  title="Last 30 days"
                  value={numberFormat.format(closed.current)}
                  comparison={closed}
                  caption="closed"
                  icon={<EventAvailableOutlinedIcon />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                <KpiCard
                  title="Resolution"
                  value={`${getAverageResolutionTime(issues).toFixed(1)} d`}
                  caption="average"
                  icon={<TimerOutlinedIcon />}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 8 }}>
                <TrendsCard issues={issues} fetchedAt={data.fetchedAt} />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <OpenByAgeChart issues={issues} fetchedAt={data.fetchedAt} />
              </Grid>

              <Grid size={{ xs: 12, md: 7 }}>
                <LabelsChart issues={issues} />
              </Grid>
              <Grid size={{ xs: 12, md: 5 }}>
                <TopUsers issues={issues} />
              </Grid>

              <Grid size={12}>
                <IssuesTable issues={issues} />
              </Grid>
            </Grid>
          </>
        )}
      </Container>
    </Box>
  );
}
