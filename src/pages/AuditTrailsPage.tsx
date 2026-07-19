import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ErrorRoundedIcon from "@mui/icons-material/ErrorRounded";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { SectionCard } from "../components/SectionCard";
import { auditTrailService } from "../services/auditTrailService";

export function AuditTrailsPage() {
  const [page, setPage] = useState(1);
  const [module, setModule] = useState("");
  const [status, setStatus] = useState<"all" | "success" | "failed">("all");
  const [search, setSearch] = useState("");

  const summaryQuery = useQuery({
    queryKey: ["audit-trails", "modules"],
    queryFn: auditTrailService.getModuleSummary
  });
  const auditQuery = useQuery({
    queryKey: ["audit-trails", page, module, status, search],
    queryFn: () => auditTrailService.getConsolidated({
      page,
      pageSize: 20,
      module: module || undefined,
      succeeded: status === "all" ? undefined : status === "success",
      search: search.trim() || undefined,
      sortBy: "CreatedAtUtc",
      sortDirection: "desc"
    })
  });

  const resetPage = () => setPage(1);

  return (
    <Box>
      <PageHeader
        title="Audit trail"
        eyebrow="Consolidated, privacy-safe activity history across every module"
      />

      <Stack spacing={2.5}>
        {summaryQuery.data?.length ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 1.5
            }}
          >
            {summaryQuery.data.map((item) => (
              <Stack
                key={item.module}
                spacing={0.5}
                sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2.5 }}
              >
                <Typography fontWeight={850}>{item.module}</Typography>
                <Typography variant="h5" fontWeight={900}>{item.totalEvents}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.failedEvents} failed · {item.successfulEvents} successful
                </Typography>
              </Stack>
            ))}
          </Box>
        ) : null}

        <SectionCard
          title="All activity"
          subtitle="Entity ID identifies the exact record affected by an operation."
        >
          <Stack spacing={2}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <TextField
                label="Search route, action, trace, or entity"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
                fullWidth
              />
              <FormControl sx={{ minWidth: 180 }}>
                <InputLabel>Module</InputLabel>
                <Select
                  value={module}
                  label="Module"
                  onChange={(event) => {
                    setModule(event.target.value);
                    resetPage();
                  }}
                >
                  <MenuItem value="">All modules</MenuItem>
                  {summaryQuery.data?.map((item) => (
                    <MenuItem key={item.module} value={item.module}>{item.module}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: 160 }}>
                <InputLabel>Result</InputLabel>
                <Select
                  value={status}
                  label="Result"
                  onChange={(event) => {
                    setStatus(event.target.value as typeof status);
                    resetPage();
                  }}
                >
                  <MenuItem value="all">All results</MenuItem>
                  <MenuItem value="success">Successful</MenuItem>
                  <MenuItem value="failed">Failed</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            {auditQuery.isLoading ? (
              <LoadingState label="Loading audit history" />
            ) : auditQuery.error ? (
              <ErrorState error={auditQuery.error} />
            ) : auditQuery.data?.items.length ? (
              <>
                <Box sx={{ overflowX: "auto" }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Time</TableCell>
                        <TableCell>Module</TableCell>
                        <TableCell>Operation</TableCell>
                        <TableCell>Entity ID</TableCell>
                        <TableCell>Result</TableCell>
                        <TableCell>Duration</TableCell>
                        <TableCell>Trace ID</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {auditQuery.data.items.map((item) => (
                        <TableRow key={item.id} hover>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            {new Date(item.createdAtUtc).toLocaleString()}
                          </TableCell>
                          <TableCell><Chip size="small" label={item.module} /></TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={750}>{item.operation}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.method} {item.route}
                            </Typography>
                          </TableCell>
                          <TableCell>{item.entityId ?? "—"}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              icon={item.succeeded ? <CheckCircleRoundedIcon /> : <ErrorRoundedIcon />}
                              label={item.statusCode}
                              color={item.succeeded ? "success" : "error"}
                            />
                          </TableCell>
                          <TableCell>{item.elapsedMilliseconds} ms</TableCell>
                          <TableCell>
                            <Tooltip title={item.traceId}>
                              <Typography variant="caption" sx={{ fontFamily: "monospace" }}>
                                {item.traceId.slice(0, 12)}…
                              </Typography>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">
                    Showing {auditQuery.data.firstItem}–{auditQuery.data.lastItem} of {auditQuery.data.totalRecords}
                  </Typography>
                  <Pagination
                    count={Math.max(auditQuery.data.totalPages, 1)}
                    page={page}
                    onChange={(_, value) => setPage(value)}
                    color="primary"
                  />
                </Stack>
              </>
            ) : (
              <EmptyState title="No audit events match these filters." />
            )}
          </Stack>
        </SectionCard>
      </Stack>
    </Box>
  );
}
