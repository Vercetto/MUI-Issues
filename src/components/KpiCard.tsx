import type { ReactNode } from "react";
import type { PeriodComparison } from "../analytics";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { blue } from "../theme";

interface KpiCardProps {
  title: string;
  value: string;
  caption?: string;
  icon: ReactNode;
  comparison?: PeriodComparison; // muestra la variación junto al valor
}

// Variación porcentual frente al periodo anterior: verde si sube, rojo si baja
function Variation({ current, previous }: PeriodComparison) {
  const diff = current - previous;
  // Sin tickets en el periodo anterior no hay porcentaje posible: mostramos la diferencia
  const amount =
    previous === 0 ? Math.abs(diff) : `${Math.abs((diff / previous) * 100).toFixed(0)}%`;
  const sign = diff > 0 ? "+" : diff < 0 ? "−" : "";

  return (
    <Tooltip title={`Previous 30 days: ${previous}`}>
      <Typography
        component="span"
        variant="body2"
        tabIndex={0}
        sx={(t) => ({
          fontWeight: 600,
          color: diff > 0 ? "success.dark" : diff < 0 ? "error.main" : "text.secondary",
          ...t.applyStyles("dark", {
            color: diff > 0 ? "success.main" : diff < 0 ? "error.light" : "text.secondary",
          }),
        })}
      >
        {sign}
        {amount}
      </Typography>
    </Tooltip>
  );
}

export default function KpiCard({ title, value, caption, icon, comparison }: KpiCardProps) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
          <Box
            sx={(t) => ({
              width: 28,
              height: 28,
              borderRadius: "8px",
              display: "grid",
              placeItems: "center",
              color: "primary.main",
              bgcolor: blue[50],
              border: "1px solid",
              borderColor: blue[100],
              "& svg": { fontSize: 16 },
              ...t.applyStyles("dark", {
                bgcolor: "rgba(10, 132, 255, 0.1)",
                borderColor: "rgba(10, 132, 255, 0.25)",
              }),
            })}
          >
            {icon}
          </Box>
          <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
            {title}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
          <Typography variant="h4" component="p">
            {value}
          </Typography>
          {comparison && <Variation {...comparison} />}
        </Box>
        {caption && (
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {caption}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
