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
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { SectionCard } from "../components/SectionCard";
import { auditTrailService } from "../services/auditTrailService";

const hiddenAuditModulePattern = /^(auth|authentication|authorization|identity|session|sessions|token|tokens|security)([._ -]|$)/i;

function isBusinessModule(moduleName: string) {
  return !hiddenAuditModulePattern.test(moduleName.trim());
}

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
      pageSize: 50,
      module: module || undefined,
      succeeded: status === "all" ? undefined : status === "success",
      search: search.trim() || undefined,
      sortBy: "CreatedAtUtc",
      sortDirection: "desc"
    })
  });

  const moduleSummary = useMemo(
    () => (summaryQuery.data ?? []).filter((item) => isBusinessModule(item.module)),
    [summaryQuery.data]
  );
  const visibleAuditItems = useMemo(
    () => (auditQuery.data?.items ?? []).filter((item) => isBusinessModule(item.module)),
    [auditQuery.data?.items]
  );

  const resetPage = () => setPage(1);

  return (
    <Box>
      <PageHeader
        title="Audit trail"
        eyebrow="Business-module activity only. Authentication events and internal API details stay hidden."
      />

      <Stack spacing={2.5}>
        {moduleSummary.length ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 1.5
            }}
          >
            {moduleSummary.map((item) => (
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
          title="Module activity"
          subtitle="Review meaningful changes without exposing authentication logs, internal routes, or diagnostic identifiers."
        >
          <Stack spacing={2}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <TextField
                label="Search module, operation, or entity"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
                fullWidth
              />
              <FormControl sx={{ minWidth: { xs: "100%", md: 180 } }}>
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
                  {moduleSummary.map((item) => (
                    <MenuItem key={item.module} value={item.module}>{item.module}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: { xs: "100%", md: 160 } }}>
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
            ) : visibleAuditItems.length ? (
              <>
                <Box sx={{ overflowX: "auto" }}>
                  <Table size="small" className="mobile-card-table">
                    <TableHead>
                      <TableRow>
                        <TableCell>Time</TableCell>
                        <TableCell>Module</TableCell>
                        <TableCell>Operation</TableCell>
                        <TableCell>Entity ID</TableCell>
                        <TableCell>Result</TableCell>
                        <TableCell>Duration</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {visibleAuditItems.map((item) => (
                        <TableRow key={item.id} hover>
                          <TableCell data-label="Time" sx={{ whiteSpace: "nowrap" }}>
                            {new Date(item.createdAtUtc).toLocaleString()}
                          </TableCell>
                          <TableCell data-label="Module" data-mobile="primary"><Chip size="small" label={item.module} /></TableCell>
                          <TableCell data-label="Operation">
                            <Typography variant="body2" fontWeight={750}>{item.operation}</Typography>
                          </TableCell>
                          <TableCell data-label="Entity ID">{item.entityId ?? "—"}</TableCell>
                          <TableCell data-label="Result">
                            <Chip
                              size="small"
                              icon={item.succeeded ? <CheckCircleRoundedIcon /> : <ErrorRoundedIcon />}
                              label={item.succeeded ? "Successful" : "Failed"}
                              color={item.succeeded ? "success" : "error"}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell data-label="Duration">{item.elapsedMilliseconds} ms</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">
                    {visibleAuditItems.length} module event{visibleAuditItems.length === 1 ? "" : "s"} shown on this page
                  </Typography>
                  <Pagination
                    count={Math.max(auditQuery.data?.totalPages ?? 1, 1)}
                    page={page}
                    onChange={(_, value) => setPage(value)}
                    color="primary"
                  />
                </Stack>
              </>
            ) : (
              <EmptyState title="No module audit events match these filters." />
            )}
          </Stack>
        </SectionCard>
      </Stack>
    </Box>
  );
}
