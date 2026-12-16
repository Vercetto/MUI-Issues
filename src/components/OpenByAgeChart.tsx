import { useMemo } from "react";
import { BarChart } from "@mui/x-charts/BarChart";
import { getOpenIssuesByAge } from "../analytics";
import { chartColors } from "../theme";
import type { Issue } from "../types";
import SectionCard from "./SectionCard";

interface OpenByAgeChartProps {
  issues: Issue[];
  fetchedAt: string;
}

export default function OpenByAgeChart({ issues, fetchedAt }: OpenByAgeChartProps) {
  const periods = useMemo(
    () => getOpenIssuesByAge(issues, new Date(fetchedAt)),
    [issues, fetchedAt]
  );

  return (
    <SectionCard title="Open tickets by age">
      <BarChart
        height={300}
        layout="horizontal"
        borderRadius={6}
        hideLegend
        yAxis={[{ scaleType: "band", data: periods.map((p) => p.label), width: 70 }]}
        // Sin eje X: cada barra ya muestra su valor. El margen extra del máximo
        // deja sitio para que el número de la barra más larga no se corte.
        xAxis={[{ position: "none", min: 0, max: Math.max(1, ...periods.map((p) => p.count)) * 1.3 }]}
        series={[
          {
            data: periods.map((p) => p.count),
            label: "Open",
            color: chartColors.open,
            barLabel: "value",
            barLabelPlacement: "outside",
          },
        ]}
      />
    </SectionCard>
  );
}
