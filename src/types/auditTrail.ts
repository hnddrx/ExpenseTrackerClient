export type AuditTrailDto = {
  id: number;
  module: string;
  operation: string;
  entityId: string | null;
  method: string;
  route: string;
  action: string;
  statusCode: number;
  succeeded: boolean;
  elapsedMilliseconds: number;
  traceId: string;
  createdAtUtc: string;
};

export type AuditModuleSummaryDto = {
  module: string;
  totalEvents: number;
  successfulEvents: number;
  failedEvents: number;
  lastEventAtUtc: string;
};

export type AuditTrailQuery = {
  page?: number;
  pageSize?: number;
  module?: string;
  operation?: string;
  entityId?: string;
  statusCode?: number;
  succeeded?: boolean;
  fromUtc?: string;
  toUtc?: string;
  traceId?: string;
  search?: string;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
};
