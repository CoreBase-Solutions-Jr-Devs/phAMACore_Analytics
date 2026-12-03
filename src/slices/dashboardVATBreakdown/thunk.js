import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  getOutputVATAnalysis as getOutputVATAnalysisApi,
  getBranches as getBranchesApi,
} from "../../helpers/fakebackend_helper";
import { getClientId } from "../../helpers/api_helper";
import { cleanBranchName, saveCachedBranches } from "../../helpers/branch_helper";
import { toList } from "../../pages/utils/apiRow";

/**
 * Fetches available branches for the active environment (development / staging / production)
 * via PowerBIAPI, which automatically attaches baseURL, connectiondb, accesskey, Authorization,
 * and resolved clientid.
 */
export const fetchVATBranches = createAsyncThunk(
  "dashboardVATBreakdown/fetchVATBranches",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getBranchesApi({ clientid: getClientId() });
      const list = toList(res);
      const formatted = list
        .map((b) => ({
          branchCode: b.bcode ?? b.branchCode ?? b.branch_ID,
          branchName: cleanBranchName(b.brancH_NAME ?? b.branchName ?? b.branch_name),
        }))
        .filter((b) => b.branchCode != null && b.branchName);

      if (formatted.length > 0) {
        saveCachedBranches(formatted);
      }
      return formatted;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error?.message || "Failed to fetch branches"
      );
    }
  }
);

/**
 * Fetches Output VAT Breakdown datasets (SUMMARY, MONTHLY, TAX_CODE, BRANCH) in parallel
 * for the selected Branch and Date range across whichever environment is active.
 */
export const fetchVATBreakdownData = createAsyncThunk(
  "dashboardVATBreakdown/fetchVATBreakdownData",
  async (
    { startDate, endDate, StartDate, EndDate, branch = null, branchcode = null, TaxCode } = {},
    { rejectWithValue }
  ) => {
    try {
      const resolvedStart = StartDate ?? startDate;
      const resolvedEnd = EndDate ?? endDate;
      if (!resolvedStart || !resolvedEnd) {
        return { summary: [], monthly: [], byTaxCode: [], byBranch: [] };
      }

      const base = {
        clientid: getClientId(),
        StartDate: resolvedStart,
        EndDate: resolvedEnd,
      };

      const resolvedBranch = branchcode ?? branch;
      if (resolvedBranch != null && resolvedBranch !== "" && resolvedBranch !== "All Branches") {
        base.branchcode = Number(resolvedBranch);
      }
      if (TaxCode) {
        base.TaxCode = TaxCode;
      }

      const safe = (promise) => promise.then(toList).catch(() => []);
      const [summary, monthly, byTaxCode, byBranch] = await Promise.all([
        safe(getOutputVATAnalysisApi({ ...base, GroupBy: "SUMMARY" })),
        safe(getOutputVATAnalysisApi({ ...base, GroupBy: "MONTHLY" })),
        safe(getOutputVATAnalysisApi({ ...base, GroupBy: "TAX_CODE" })),
        safe(getOutputVATAnalysisApi({ ...base, GroupBy: "BRANCH" })),
      ]);

      return { summary, monthly, byTaxCode, byBranch };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error?.message || "Failed to fetch VAT breakdown data"
      );
    }
  }
);
