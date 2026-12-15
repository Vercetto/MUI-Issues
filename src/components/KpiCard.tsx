import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import { blue } from "../theme";

interface KpiCardProps {
  title: string;
  value: string;
  caption?: string;
  icon: ReactNode;
  children?: ReactNode; // contenido extra debajo del valor (p. ej. una barra)
}

export default function KpiCard({ title, value, caption, icon, children }: KpiCardProps) {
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
        <Typography variant="h4" component="p">
          {value}
        </Typography>
        {caption && (
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {caption}
          </Typography>
        )}
        {children}
      </CardContent>
    </Card>
  );
}
