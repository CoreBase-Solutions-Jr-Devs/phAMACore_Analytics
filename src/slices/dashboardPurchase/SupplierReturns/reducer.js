import { createSlice } from "@reduxjs/toolkit";
import { getKPISupplierReturns } from "./thunk";

const formatDMY = (date) => date.toLocaleDateString("en-GB");

const getErrorMessage = (action, fallback) => {
  return (
    action.payload?.message ||
    action.payload ||
    action.error?.message ||
    fallback
  );
};

const initialState = {
  KPISupplierReturns: [],
  KPISupplierReturnsSummary: [],
  KPISupplierReturnsSupplier: [],
  KPISupplierReturnsDrilldown: [],
  KPISupplierReturnsBranch: [],
  KPISupplierReturnsSKU: [],
  KPISupplierReturnsReason: [],

  loading: {
    kpiSupplierReturns: false,
  },

  error: {
    kpiSupplierReturns: null,
  },

  filters: {
    branchcode: "",
    dateRange: "Month To Yesterday",
    startDate: formatDMY(
      new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    ),
    endDate: formatDMY(new Date(new Date().setDate(new Date().getDate() - 1))),
  },
};

const SupplierReturnsSlice = createSlice({
  name: "supplierReturns",

  initialState,

  reducers: {
    setBranch: (state, action) => {
      state.filters.branch = action.payload;
    },

    setDateRange: (state, action) => {
      const type = action.payload;

      state.filters.dateRange = type;

      switch (type) {
        case "Today": {
          const today = new Date();

          state.filters.startDate = formatDMY(today);
          state.filters.endDate = formatDMY(today);

          break;
        }

        case "Yesterday": {
          const y = new Date();

          y.setDate(y.getDate() - 1);

          state.filters.startDate = formatDMY(y);
          state.filters.endDate = formatDMY(y);

          break;
        }

        case "This Week": {
          const today = new Date();

          const start = new Date(today);

          start.setDate(today.getDate() - today.getDay());

          const end = new Date(start);

          end.setDate(start.getDate() + 6);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);

          break;
        }

        case "Last Week": {
          const today = new Date();

          const currentWeekStart = new Date(today);

          currentWeekStart.setDate(today.getDate() - today.getDay());

          const start = new Date(currentWeekStart);

          start.setDate(currentWeekStart.getDate() - 7);

          const end = new Date(start);

          end.setDate(start.getDate() + 6);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);

          break;
        }

        case "This Month": {
          const today = new Date();

          const start = new Date(today.getFullYear(), today.getMonth(), 1);

          const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);

          break;
        }

        case "Last Month": {
          const today = new Date();

          const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);

          const end = new Date(today.getFullYear(), today.getMonth(), 0);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);

          break;
        }

        case "This Year": {
          const today = new Date();

          const start = new Date(today.getFullYear(), 0, 1);

          const end = new Date(today.getFullYear(), 11, 31);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);

          break;
        }

        case "Last Year": {
          const today = new Date();

          const start = new Date(today.getFullYear() - 1, 0, 1);

          const end = new Date(today.getFullYear() - 1, 11, 31);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);

          break;
        }

        case "Month To Date": {
          const today = new Date();

          const start = new Date(today.getFullYear(), today.getMonth(), 1);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(today);

          break;
        }

        case "Year To Date": {
          const today = new Date();

          const start = new Date(today.getFullYear(), 0, 1);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(today);

          break;
        }

        case "Month To Yesterday": {
          const today = new Date();

          const start = new Date(today.getFullYear(), today.getMonth(), 1);

          const yesterday = new Date(today);
          yesterday.setDate(today.getDate() - 1);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(yesterday);

          break;
        }

        case "Year To Yesterday": {
          const today = new Date();

          const start = new Date(today.getFullYear(), 0, 1);

          const yesterday = new Date(today);
          yesterday.setDate(today.getDate() - 1);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(yesterday);

          break;
        }

        case "Custom":
          state.filters.dateRange = "Custom";
          break;

        default:
          break;
      }
    },

    setStartDate: (state, action) => {
      state.filters.startDate = action.payload;
    },

    setEndDate: (state, action) => {
      state.filters.endDate = action.payload;
    },

    setGroupBy: (state, action) => {
      state.filters.groupBy = action.payload;
    },

    setTopN: (state, action) => {
      state.filters.topN = action.payload;
    },

    clearSupplierReturnsData: () => initialState,
  },

  extraReducers: (builder) => {
    builder
      // ------------------------------------------
      // KPI SUPPLIER RETURNS
      // ------------------------------------------

      .addCase(getKPISupplierReturns.pending, (state) => {
        state.loading.kpiSupplierReturns = true;
        state.error.kpiSupplierReturns = null;
      })

      .addCase(getKPISupplierReturns.fulfilled, (state, action) => {
        state.loading.kpiSupplierReturns = false;
        state.error.kpiSupplierReturns = null;

        const groupBy = action.meta.arg?.groupBy;

        const result = action.payload?.result || action.payload || [];

        state.KPISupplierReturns = result;

        switch (groupBy) {
          case "SUMMARY":
            state.KPISupplierReturnsSummary = result;
            break;
          case "SUPPLIER":
            state.KPISupplierReturnsSupplier = result;
            break;
          case "DRILLDOWN":
            state.KPISupplierReturnsDrilldown = result;
            break;
          case "BRANCH":
            state.KPISupplierReturnsBranch = result;
            break;
          case "REASON":
            state.KPISupplierReturnsReason = result;
            break;
          case "SKU":
            state.KPISupplierReturnsSKU = result;
            break;
          default:
            break;
        }
      })

      .addCase(getKPISupplierReturns.rejected, (state, action) => {
        state.loading.kpiSupplierReturns = false;
        state.error.kpiSupplierReturns = getErrorMessage(
          action,
          "Error loading kpi supplier returns",
        );
      });
  },
});

export const {
  setBranch,
  setDateRange,
  setStartDate,
  setEndDate,
  setGroupBy,
  setTopN,
  clearSupplierReturnsData,
} = SupplierReturnsSlice.actions;

export default SupplierReturnsSlice.reducer;
