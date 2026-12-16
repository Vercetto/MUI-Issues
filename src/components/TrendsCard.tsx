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
  fetchedAt: string;
}

// Tarjeta que alterna entre el stock semanal y la actividad
export default function TrendsCard({ issues, fetchedAt }: TrendsCardProps) {
  const [view, setView] = useState<View>("backlog");

  const activity = useMemo(() => getActivityTimeline(issues), [issues]);
  const weekly =
    activity.length > 1 &&
    activity[1].date.getTime() - activity[0].date.getTime() > 86_400_000 * 2;

  const backlog = useMemo(
    () => getWeeklyBacklog(issues, new Date(fetchedAt)),
    [issues, fetchedAt]
  );

  const isBacklog = view === "backlog";

  return (
    <SectionCard
      title={isBacklog ? "Weekly backlog" : "Activity"}
      subtitle={
        isBacklog
          ? "Open tickets at week end and average days to close"
          : `Issues created and closed per ${weekly ? "week" : "day"}`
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
