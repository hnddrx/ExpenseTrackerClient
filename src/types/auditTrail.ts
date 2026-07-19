export type AuditTrailDto = {
  id: number;
  module: string;
  operation: string;
  entityId: string | null;
  succeeded: boolean;
  elapsedMilliseconds: number;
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
  succeeded?: boolean;
  fromUtc?: string;
  toUtc?: string;
  search?: string;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
};
