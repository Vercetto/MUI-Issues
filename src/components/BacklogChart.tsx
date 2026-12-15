import { LineChart } from "@mui/x-charts/LineChart";
import type { BacklogPoint } from "../analytics";
import { fullFormat, tickFormatFor } from "../format";
import { chartColors } from "../theme";

// Stock de tickets abiertos (eje izquierdo) y días promedio de los cerrados (eje derecho)
export default function BacklogChart({ points }: { points: BacklogPoint[] }) {
  const tickFormat = tickFormatFor(points.map((p) => p.date));

  return (
    <LineChart
      height={300}
      grid={{ horizontal: true }}
      xAxis={[
        {
          scaleType: "time",
          data: points.map((p) => p.date),
          valueFormatter: (d: Date, context) =>
            context.location === "tick"
              ? tickFormat.format(d)
              : `Week ending ${fullFormat.format(d)}`,
        },
      ]}
      yAxis={[
        { id: "stock", min: 0, width: 60, label: "Open tickets" },
        { id: "days", min: 0, width: 60, position: "right", label: "Avg. days to close" },
      ]}
      series={[
        {
          yAxisId: "days",
          data: points.map((p) => p.averageDays),
          label: "Avg. days to close (right axis)",
          color: chartColors.closed,
          showMark: false,
          connectNulls: true, // semanas sin ningún ticket cerrado
          curve: "linear",
          valueFormatter: (v) => (v === null ? "No tickets closed" : `${v.toFixed(1)} days`),
        },
        {
          yAxisId: "stock",
          data: points.map((p) => p.open),
          label: "Open tickets (left axis)",
          color: chartColors.open,
          showMark: false,
          curve: "linear",
        },
      ]}
    />
  );
}
