import { useMemo, useState } from "react";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import FormControlLabel from "@mui/material/FormControlLabel";
import LinearProgress from "@mui/material/LinearProgress";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { getTopUsers } from "../analytics";
import type { Issue } from "../types";
import SectionCard from "./SectionCard";

export default function TopUsers({ issues }: { issues: Issue[] }) {
  const [hideBots, setHideBots] = useState(true);
  const ranking = getTopUsers(issues, 6, hideBots);
  const max = ranking[0]?.[1] ?? 1;

  // login -> avatar, para mostrar la foto de cada usuario
  const avatars = useMemo(() => {
    const map = new Map<string, string>();
    for (const issue of issues) {
      if (issue.user) map.set(issue.user.login, issue.user.avatar_url);
    }
    return map;
  }, [issues]);

  return (
    <SectionCard
      title="Top users"
      subtitle="Who opens the most issues"
      action={
        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={hideBots}
              onChange={(e) => setHideBots(e.target.checked)}
            />
          }
          label={<Typography variant="body2">Hide bots</Typography>}
          sx={{ mr: 0 }}
        />
      }
    >
      <Stack spacing={2} sx={{ mt: 1 }}>
        {ranking.map(([login, count]) => (
          <Box key={login} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar src={avatars.get(login)} alt={login} sx={{ width: 32, height: 32 }} />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                <Link
                  href={`https://github.com/${login}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  variant="body2"
                  sx={{ fontWeight: 600, color: "text.primary" }}
                  noWrap
                >
                  {login}
                </Link>
                <Typography variant="body2" sx={{ color: "text.secondary", ml: 1 }}>
                  {count}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={(count / max) * 100}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Box>
          </Box>
        ))}
        {ranking.length === 0 && (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            No data.
          </Typography>
        )}
      </Stack>
    </SectionCard>
  );
}
