import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  getOutputVATAnalysis as getOutputVATAnalysisApi,
  getBranches as getBranchesApi,
} from "../../helpers/fakebackend_helper";
import { getClientId } from "../../helpers/api_helper";
import { cleanBranchName, saveCachedBranches } from "../../helpers/branch_helper";
import { toList } from "../../pages/utils/apiRow";
import { getErrorMessage } from "../../pages/utils/errorHelper";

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
      return rejectWithValue(getErrorMessage(error, "Failed to fetch branches"));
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
        return {
          summary: [],
          monthly: [],
          byTaxCode: [],
          byBranch: [],
          errors: { summary: null, monthly: null, byTaxCode: null, byBranch: null },
        };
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

      const [summaryRes, monthlyRes, taxCodeRes, branchRes] = await Promise.allSettled([
        getOutputVATAnalysisApi({ ...base, GroupBy: "SUMMARY" }),
        getOutputVATAnalysisApi({ ...base, GroupBy: "MONTHLY" }),
        getOutputVATAnalysisApi({ ...base, GroupBy: "TAX_CODE" }),
        getOutputVATAnalysisApi({ ...base, GroupBy: "BRANCH" }),
      ]);

      const unwrap = (res, fallback) =>
        res.status === "fulfilled"
          ? { data: toList(res.value), error: null }
          : { data: [], error: getErrorMessage(res.reason, fallback) };

      const summary = unwrap(summaryRes, "Failed to load VAT summary");
      const monthly = unwrap(monthlyRes, "Failed to load monthly VAT trend");
      const byTaxCode = unwrap(taxCodeRes, "Failed to load VAT breakdown by tax code");
      const byBranch = unwrap(branchRes, "Failed to load VAT breakdown by branch");

      const allFailed =
        summary.error && monthly.error && byTaxCode.error && byBranch.error;

      if (allFailed) {
        return rejectWithValue(summary.error || "Failed to load VAT breakdown data");
      }

      return {
        summary: summary.data,
        monthly: monthly.data,
        byTaxCode: byTaxCode.data,
        byBranch: byBranch.data,
        errors: {
          summary: summary.error,
          monthly: monthly.error,
          byTaxCode: byTaxCode.error,
          byBranch: byBranch.error,
        },
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to load VAT breakdown data"));
    }
  }
);
