import { useMemo, useState } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { getActivityTimeline, getWeeklyBacklog } from "../analytics";
import type { Issue } from "../types";
import ActivityChart from "./ActivityChart";
import BacklogChart from "./BacklogChart";
import SectionCard from "./SectionCard";

type View = "backlog" | "activity";

interface TrendsCardProps {
  issues: Issue[]; // con el filtro por año aplicado
  allIssues: Issue[]; // sin filtrar: el stock real incluye tickets de años anteriores
  year: number | null; // año filtrado, o null si se muestran todos
  fetchedAt: string;
}

// Tarjeta que alterna entre el stock semanal y la actividad
export default function TrendsCard({ issues, allIssues, year, fetchedAt }: TrendsCardProps) {
  const [view, setView] = useState<View>("backlog");

  const activity = useMemo(() => getActivityTimeline(issues), [issues]);
  const weekly =
    activity.length > 1 &&
    activity[1].date.getTime() - activity[0].date.getTime() > 86_400_000 * 2;

  const allWeeks = useMemo(
    () => getWeeklyBacklog(allIssues, new Date(fetchedAt)),
    [allIssues, fetchedAt]
  );
  const backlog = useMemo(
    () => (year === null ? allWeeks : allWeeks.filter((p) => p.date.getFullYear() === year)),
    [allWeeks, year]
  );

  const isBacklog = view === "backlog";
  const backlogSubtitle =
    "Open tickets at week end and average days to close" +
    (year === null ? "" : ` · includes tickets created before ${year}`);

  return (
    <SectionCard
      title={isBacklog ? "Weekly backlog" : "Activity"}
      subtitle={
        isBacklog ? backlogSubtitle : `Issues created and closed per ${weekly ? "week" : "day"}`
      }
      action={
        <ToggleButtonGroup
          size="small"
          exclusive
          value={view}
          onChange={(_e, value: View | null) => value && setView(value)}
          aria-label="Chart view"
        >
          <ToggleButton value="backlog">Backlog</ToggleButton>
          <ToggleButton value="activity">Activity</ToggleButton>
        </ToggleButtonGroup>
      }
    >
      {isBacklog ? <BacklogChart points={backlog} /> : <ActivityChart points={activity} />}
    </SectionCard>
  );
}
