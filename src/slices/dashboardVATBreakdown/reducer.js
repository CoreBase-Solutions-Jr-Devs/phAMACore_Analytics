import { createSlice } from "@reduxjs/toolkit";
import { computeDateRangeValues } from "../dashboardMyBusiness/reducer";
import { DEFAULT_DATE_RANGE } from "../../pages/utils/dateHelper";
import { fetchVATBranches, fetchVATBreakdownData } from "./thunk";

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
        state.errorBranches = action.payload || action.error?.message || "Failed to load branches";
      })

      // VAT Breakdown Data (guarded by requestId so older in-flight responses cannot overwrite newer filters)
      .addCase(fetchVATBreakdownData.pending, (state, action) => {
        state.loadingVATBreakdown = true;
        state.errorVATBreakdown = null;
        state.latestRequestId = action.meta.requestId;
      })
      .addCase(fetchVATBreakdownData.fulfilled, (state, action) => {
        if (state.latestRequestId !== action.meta.requestId) return;
        state.loadingVATBreakdown = false;
        state.vatBreakdown = action.payload || {
          summary: [],
          monthly: [],
          byTaxCode: [],
          byBranch: [],
        };
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(fetchVATBreakdownData.rejected, (state, action) => {
        if (state.latestRequestId !== action.meta.requestId || action.meta.aborted) return;
        state.loadingVATBreakdown = false;
        state.errorVATBreakdown =
          action.payload || action.error?.message || "Failed to load VAT breakdown data";
      });
  },
});

export const { applyFilters, resetFilters } = dashboardVATBreakdownSlice.actions;

export default dashboardVATBreakdownSlice.reducer;
