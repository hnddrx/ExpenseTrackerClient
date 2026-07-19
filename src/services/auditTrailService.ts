import { httpClient } from "../api/httpClient";
import type { PagedResult } from "../types/api";
import type {
  AuditModuleSummaryDto,
  AuditTrailDto,
  AuditTrailQuery
} from "../types/auditTrail";

export const auditTrailService = {
  async getConsolidated(query: AuditTrailQuery) {
    const { data } = await httpClient.get<PagedResult<AuditTrailDto>>(
      "/audit-trails",
      { params: query }
    );
    return data;
  },

  async getModuleSummary() {
    const { data } = await httpClient.get<AuditModuleSummaryDto[]>(
      "/audit-trails/modules"
    );
    return data;
  }
};
