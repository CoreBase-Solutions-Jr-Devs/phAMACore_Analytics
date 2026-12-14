import { createSlice } from "@reduxjs/toolkit";
import {
  getSalesTransactions,
  getMonthlySales,
  getMonthToDateSales,
  getLastYearMonthToDateSales,
  getLastYearMonthlySales,
  getKPISalesTransactions,
  getBranches,
} from "./thunk";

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
  sales: [],
  monthlySales: [],
  monthToDateSales: [],
  lastYearMonthToDateSales: [],
  lastYearMonthlySales: [],
  branches: [],
  kpiSales: [],
  kpiOverdueAccounts: [],
  salesSummary: [],
  salesBranch: [],
  salesBranch_Type: [],
  salesComparativeYTD: [],
  salesComparativeMTD: [],
  salesMonthly: [],
  salesDaily: [],
  salesPeriodicBreakdown: [],

  loading: {
    salesTransactions: false,
    monthlySales: false,
    monthToDateSales: false,
    lastYearMonthToDateSales: false,
    lastYearMonthlySales: false,
    branches: false,
    kpiSalesTransactions: false,
  },

  error: {
    salesTransactions: null,
    monthlySales: null,
    monthToDateSales: null,
    lastYearMonthToDateSales: null,
    lastYearMonthlySales: null,
    branches: null,
    kpiSalesTransactions: null,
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

const salesSlice = createSlice({
  name: "sales",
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

    clearSalesData: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      .addCase(getSalesTransactions.pending, (state) => {
        state.loading.salesTransactions = true;
        state.error.salesTransactions = null;
      })

      .addCase(getSalesTransactions.fulfilled, (state, action) => {
        state.loading.salesTransactions = false;
        state.error.salesTransactions = null;

        const data = action.payload?.result || action.payload || [];

        state.sales = data;
      })

      .addCase(getSalesTransactions.rejected, (state, action) => {
        state.loading.salesTransactions = false;
        state.error.salesTransactions = getErrorMessage(
          action,
          "Error loading sales Transactions",
        );
      })

      .addCase(getKPISalesTransactions.pending, (state) => {
        state.loading.kpiSalesTransactions = true;
        state.error.kpiSalesTransactions = null;
      })

      .addCase(getKPISalesTransactions.fulfilled, (state, action) => {
        state.loading.kpiSalesTransactions = false;
        state.error.kpiSalesTransactions = null;

        const groupBy = action.meta.arg?.groupBy;
        const result = action.payload?.result || action.payload || [];

        switch (groupBy) {
          case "TYPE":
            state.salesType = result;
            break;

          case "BRANCH":
            state.salesBranch = result;
            break;

          case "BRANCH_TYPE":
            state.salesBranch_Type = result;
            break;

          case "COMPARATIVE_YTD":
            state.salesComparativeYTD = result;
            break;

          case "COMPARATIVE_MTD":
            state.salesComparativeMTD = result;
            break;

          case "MONTHLY":
            state.salesMonthly = result;
            break;

          case "DAILY":
            state.salesDaily = result;
            break;

          default:
            break;
        }
      })

      .addCase(getKPISalesTransactions.rejected, (state, action) => {
        state.loading.kpiSalesTransactions = false;
        state.error.kpiSalesTransactions = getErrorMessage(
          action,
          "Error loading KPI sales Transactions",
        );
      })

      .addCase(getMonthlySales.pending, (state) => {
        state.loading.monthlySales = true;
        state.error.monthlySales = null;
      })

      .addCase(getMonthlySales.fulfilled, (state, action) => {
        state.loading.monthlySales = false;
        state.error.monthlySales = null;

        state.monthlySales = action.payload?.result || action.payload || [];
      })

      .addCase(getMonthlySales.rejected, (state, action) => {
        state.loading.monthlySales = false;
        state.error.monthlySales = getErrorMessage(
          action,
          "Error loading monthly Sales",
        );
      })

      .addCase(getLastYearMonthlySales.pending, (state) => {
        state.loading.lastYearMonthlySales = true;
        state.error.lastYearMonthlySales = null;
      })

      .addCase(getLastYearMonthlySales.fulfilled, (state, action) => {
        state.loading.lastYearMonthlySales = false;
        state.error.lastYearMonthlySales = null;

        state.lastYearMonthlySales =
          action.payload?.result || action.payload || [];
      })

      .addCase(getLastYearMonthlySales.rejected, (state, action) => {
        state.loading.lastYearMonthlySales = false;
        state.error.lastYearMonthlySales = getErrorMessage(
          action,
          "Error loading last year monthly sales",
        );
      })

      .addCase(getMonthToDateSales.pending, (state) => {
        state.loading.monthToDateSales = true;
        state.error.monthToDateSales = null;
      })

      .addCase(getMonthToDateSales.fulfilled, (state, action) => {
        state.loading.monthToDateSales = false;
        state.error.monthToDateSales = null;

        state.monthToDateSales = action.payload?.result || action.payload || [];
      })

      .addCase(getMonthToDateSales.rejected, (state, action) => {
        state.loading.monthToDateSales = false;
        state.error.monthToDateSales = getErrorMessage(
          action,
          "Error loading month-to-date sales",
        );
      })

      .addCase(getLastYearMonthToDateSales.pending, (state) => {
        state.loading.lastYearMonthToDateSales = true;
        state.error.lastYearMonthToDateSales = null;
      })

      .addCase(getLastYearMonthToDateSales.fulfilled, (state, action) => {
        state.loading.lastYearMonthToDateSales = false;
        state.error.lastYearMonthToDateSales = null;

        state.lastYearMonthToDateSales =
          action.payload?.result || action.payload || [];
      })

      .addCase(getLastYearMonthToDateSales.rejected, (state, action) => {
        state.loading.lastYearMonthToDateSales = false;
        state.error.lastYearMonthToDateSales = getErrorMessage(
          action,
          "Error loading last year month-to-date sales",
        );
      })

      .addCase(getBranches.pending, (state) => {
        state.loading.branches = true;
        state.error.branches = null;
      })

      .addCase(getBranches.fulfilled, (state, action) => {
        state.loading.branches = false;
        state.error.branches = null;

        state.branches = action.payload?.result || action.payload || [];
      })

      .addCase(getBranches.rejected, (state, action) => {
        state.loading.branches = false;
        state.error.branches = getErrorMessage(
          action,
          "Error loading branches",
        );
      });
  },
});

export const {
  setBranch,
  setDateRange,
  setStartDate,
  setEndDate,
  clearSalesData,
} = salesSlice.actions;

export default salesSlice.reducer;
