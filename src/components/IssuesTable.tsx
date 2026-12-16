import { useMemo, useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import {
  getAllLabels,
  getAllUsers,
  getClosedIssues,
  getIssuesByLabel,
  getIssuesByUser,
  getOpenIssues,
  getResolutionDays,
  searchIssues,
} from "../analytics";
import { fullFormat, numberFormat } from "../format";
import type { Issue, Label } from "../types";
import SectionCard from "./SectionCard";

type StateFilter = "all" | "open" | "closed";

const columns: GridColDef<Issue>[] = [
  {
    field: "number",
    headerName: "#",
    width: 90,
    renderCell: ({ row }) => (
      <Link href={row.html_url} target="_blank" rel="noopener noreferrer" underline="hover">
        #{row.number}
      </Link>
    ),
  },
  { field: "title", headerName: "Title", flex: 1, minWidth: 260 },
  {
    field: "state",
    headerName: "Status",
    width: 110,
    renderCell: ({ row }) => (
      <Chip
        size="small"
        variant="outlined"
        label={row.state === "open" ? "Open" : "Closed"}
        color={row.state === "open" ? "success" : "secondary"}
      />
    ),
  },
  {
    field: "labels",
    headerName: "Labels",
    width: 260,
    sortable: false,
    valueGetter: (labels: Label[]) => labels.map((l) => l.name).join(", "),
    renderCell: ({ row }) => (
      <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", height: "100%", overflow: "hidden" }}>
        {row.labels.map((l) => (
          <Chip
            key={l.name}
            size="small"
            label={l.name}
            sx={{
              height: 22,
              fontSize: 12,
              bgcolor: `#${l.color}22`,
              border: `1px solid #${l.color}66`,
            }}
          />
        ))}
      </Box>
    ),
  },
  {
    field: "user",
    headerName: "Author",
    width: 190,
    valueGetter: (_value, row) => row.user?.login ?? "",
    renderCell: ({ row }) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, height: "100%" }}>
        <Avatar src={row.user?.avatar_url} sx={{ width: 22, height: 22 }} />
        <Typography variant="body2" noWrap>
          {row.user?.login}
        </Typography>
      </Box>
    ),
  },
  {
    field: "created_at",
    headerName: "Created",
    width: 130,
    valueFormatter: (value: string) => fullFormat.format(new Date(value)),
  },
  {
    field: "resolution",
    headerName: "Resolution",
    width: 120,
    type: "number",
    valueGetter: (_value, row) => getResolutionDays(row),
    valueFormatter: (value: number | null) => (value === null ? "—" : `${value.toFixed(1)} d`),
  },
  { field: "comments", headerName: "Comments", width: 100, type: "number" },
];

export default function IssuesTable({ issues }: { issues: Issue[] }) {
  const [text, setText] = useState("");
  const [label, setLabel] = useState<string | null>(null);
  const [user, setUser] = useState<string | null>(null);
  const [state, setState] = useState<StateFilter>("all");

  const allLabels = useMemo(() => getAllLabels(issues), [issues]);
  const allUsers = useMemo(() => getAllUsers(issues), [issues]);

  // Aplicamos los filtros uno detrás de otro con las funciones de analytics.ts
  const rows = useMemo(() => {
    let result = searchIssues(issues, text);
    if (label) result = getIssuesByLabel(result, label);
    if (user) result = getIssuesByUser(result, user);
    if (state === "open") result = getOpenIssues(result);
    if (state === "closed") result = getClosedIssues(result);
    return result;
  }, [issues, text, label, user, state]);

  return (
    <SectionCard
      title="Issues"
      subtitle={`${numberFormat.format(rows.length)} of ${numberFormat.format(issues.length)} issues`}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        sx={{ mb: 2, mt: 1 }}
      >
        <TextField
          size="small"
          placeholder="Search by title…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          sx={{ flex: 2 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
        <Autocomplete
          size="small"
          options={allLabels}
          value={label}
          onChange={(_e, value) => setLabel(value)}
          renderInput={(params) => <TextField {...params} placeholder="Label" />}
          sx={{ flex: 1, minWidth: 180 }}
        />
        <Autocomplete
          size="small"
          options={allUsers}
          value={user}
          onChange={(_e, value) => setUser(value)}
          renderInput={(params) => <TextField {...params} placeholder="Author" />}
          sx={{ flex: 1, minWidth: 180 }}
        />
        <ToggleButtonGroup
          size="small"
          exclusive
          value={state}
          onChange={(_e, value: StateFilter | null) => value && setState(value)}
        >
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="open">Open</ToggleButton>
          <ToggleButton value="closed">Closed</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      {/* La tabla necesita un alto fijo: con más filas por página hace scroll interno */}
      <Box sx={{ height: 520 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          getRowId={(row) => row.number}
          density="compact"
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
            sorting: { sortModel: [{ field: "number", sort: "desc" }] },
          }}
          sx={{ border: "none", "--DataGrid-containerBackground": "transparent" }}
        />
      </Box>
    </SectionCard>
  );
}
