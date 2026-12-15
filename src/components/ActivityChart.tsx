import { LineChart } from "@mui/x-charts/LineChart";
import type { TimelinePoint } from "../analytics";
import { fullFormat, tickFormatFor } from "../format";
import { chartColors } from "../theme";

// Tickets creados y cerrados en cada periodo
export default function ActivityChart({ points }: { points: TimelinePoint[] }) {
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
            (context.location === "tick" ? tickFormat : fullFormat).format(d),
        },
      ]}
      series={[
        {
          data: points.map((p) => p.created),
          label: "Created",
          color: chartColors.created,
          showMark: false,
          curve: "monotoneX",
        },
        {
          data: points.map((p) => p.closed),
          label: "Closed",
          color: chartColors.closed,
          showMark: false,
          curve: "monotoneX",
        },
      ]}
    />
  );
}
