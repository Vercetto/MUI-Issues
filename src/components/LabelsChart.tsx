import { BarChart } from "@mui/x-charts/BarChart";
import { getMostUsedLabels } from "../analytics";
import { blue } from "../theme";
import type { Issue } from "../types";
import SectionCard from "./SectionCard";

export default function LabelsChart({ issues }: { issues: Issue[] }) {
  const labels = getMostUsedLabels(issues, 8);

  return (
    <SectionCard title="Most used labels" subtitle="Top 8 by number of issues">
      <BarChart
        height={320}
        layout="horizontal"
        grid={{ vertical: true }}
        borderRadius={6}
        yAxis={[
          {
            scaleType: "band",
            data: labels.map(([name]) => name),
            width: 170,
          },
        ]}
        series={[
          {
            data: labels.map(([, count]) => count),
            label: "Issues",
            color: blue[400],
          },
        ]}
        hideLegend
      />
    </SectionCard>
  );
}
