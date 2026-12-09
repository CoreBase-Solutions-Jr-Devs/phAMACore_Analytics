import { createSlice } from "@reduxjs/toolkit";
import { computeDateRangeValues } from "../dashboardMyBusiness/reducer";
import { DEFAULT_DATE_RANGE } from "../../pages/utils/dateHelper";
import { fetchVATBranches, fetchVATBreakdownData } from "./thunk";
import { getErrorMessage } from "../../pages/utils/errorHelper";

const emptyVatErrors = () => ({
  summary: null,
  monthly: null,
  byTaxCode: null,
  byBranch: null,
});

const defaultFilters = () => {
  const { startDate, endDate } = computeDateRangeValues(DEFAULT_DATE_RANGE);
  return {
    branch: null,
    dateRange: DEFAULT_DATE_RANGE,
    startDate,
    endDate,
  };
};

const initialState = {
  branches: [],
  loadingBranches: false,
  errorBranches: null,

  vatBreakdown: { summary: [], monthly: [], byTaxCode: [], byBranch: [] },
  vatErrors: emptyVatErrors(),
  loadingVATBreakdown: false,
  errorVATBreakdown: null,
  latestRequestId: null,
  lastFetchedAt: null,

  appliedFilters: defaultFilters(),
};

const dashboardVATBreakdownSlice = createSlice({
  name: "dashboardVATBreakdown",
  initialState,
  reducers: {
    applyFilters(state, action) {
      const payload = action.payload || {};
      const next = {
        ...state.appliedFilters,
        ...payload,
      };

      if (payload.dateRange && payload.dateRange !== "Custom" && (!payload.startDate || !payload.endDate)) {
        const computed = computeDateRangeValues(
          payload.dateRange,
          next.startDate,
          next.endDate
        );
        next.startDate = computed.startDate;
        next.endDate = computed.endDate;
      }

      state.appliedFilters = next;
    },
    resetFilters(state) {
      state.appliedFilters = defaultFilters();
    },
  },
  extraReducers: (builder) => {
    builder
      // Branches
      .addCase(fetchVATBranches.pending, (state) => {
        state.loadingBranches = true;
        state.errorBranches = null;
      })
      .addCase(fetchVATBranches.fulfilled, (state, action) => {
        state.loadingBranches = false;
        state.branches = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchVATBranches.rejected, (state, action) => {
        state.loadingBranches = false;
        state.errorBranches = getErrorMessage(
          action.payload || action.error,
          "Failed to load branches"
        );
      })

      // VAT Breakdown Data (guarded by requestId so older in-flight responses cannot overwrite newer filters)
      .addCase(fetchVATBreakdownData.pending, (state, action) => {
        state.loadingVATBreakdown = true;
        state.errorVATBreakdown = null;
        state.vatErrors = emptyVatErrors();
        state.latestRequestId = action.meta.requestId;
      })
      .addCase(fetchVATBreakdownData.fulfilled, (state, action) => {
        if (state.latestRequestId !== action.meta.requestId) return;
        state.loadingVATBreakdown = false;
        const payload = action.payload || {};
        state.vatBreakdown = {
          summary: Array.isArray(payload.summary) ? payload.summary : [],
          monthly: Array.isArray(payload.monthly) ? payload.monthly : [],
          byTaxCode: Array.isArray(payload.byTaxCode) ? payload.byTaxCode : [],
          byBranch: Array.isArray(payload.byBranch) ? payload.byBranch : [],
        };
        state.vatErrors = payload.errors || emptyVatErrors();
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(fetchVATBreakdownData.rejected, (state, action) => {
        if (state.latestRequestId !== action.meta.requestId || action.meta.aborted) return;
        state.loadingVATBreakdown = false;
        state.vatBreakdown = { summary: [], monthly: [], byTaxCode: [], byBranch: [] };
        state.vatErrors = emptyVatErrors();
        state.errorVATBreakdown = getErrorMessage(
          action.payload || action.error,
          "Failed to load VAT breakdown data"
        );
      });
  },
});

export const { applyFilters, resetFilters } = dashboardVATBreakdownSlice.actions;

export default dashboardVATBreakdownSlice.reducer;
