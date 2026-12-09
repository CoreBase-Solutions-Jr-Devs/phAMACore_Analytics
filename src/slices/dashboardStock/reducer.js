import { createSlice } from "@reduxjs/toolkit";
import { fetchBatchExpiry, fetchBatchExpiryNeo, fetchBranches, fetchDailyClosingStock, fetchKPICriticalStockouts, fetchKPIImbalances, fetchKPIItemMovement, fetchKPISalesTransactions, fetchKPISlowMovingStock, fetchKPIStockHealth, fetchKPIStockVsMovement, fetchKPITotalStockValueByBranch, fetchStockInventoryKPIs, fetchStockMovements, fetchKPISellThroughAnalysis, fetchKPIBranchOrderFillRate, fetchKPIBranchTransfers } from "./thunk";
import { saveCachedBranches, cleanBranchName, getActiveBranch } from "../../helpers/branch_helper";
import { DEFAULT_DATE_RANGE } from "../../pages/utils/dateHelper";
import { getErrorMessage } from "../../pages/utils/errorHelper";

const formatDMY = (date) => date.toLocaleDateString("en-GB");
const getMonthToYesterdayBounds = () => {
  const today = new Date();
  // On the 1st of the month, yesterday is the last day of the previous month:
  // use the full previous month instead of an inverted startDate > endDate range.
  if (today.getDate() === 1) {
    return {
      start: new Date(today.getFullYear(), today.getMonth() - 1, 1),
      end: new Date(today.getFullYear(), today.getMonth(), 0),
    };
  }
  const end = new Date(today);
  end.setDate(end.getDate() - 1);
  return {
    start: new Date(today.getFullYear(), today.getMonth(), 1),
    end,
  };
};

const defaultFilters = (branch = 0) => {
  const { start, end } = getMonthToYesterdayBounds();
  return {
    branch: branch ?? 0,
    // Month to Yesterday by default: a one-day window made the cover and velocity figures meaningless
    dateRange: DEFAULT_DATE_RANGE,
    startDate: formatDMY(start),
    endDate: formatDMY(end),
  };
};

const persistedBranch = getActiveBranch("stock") ?? 0;

export const initialState = {
  dailyClosingStock: [],
  stockMovements: [],
  batchExpiry: [],
  batchExpiryNeo: [],
  branches: [],
  totalStockValueByBranch: [],
  stockHealth: [],
  criticalStockouts: [],
  slowMovingStock: [],
  imbalances: [],
  stockVsMovement: [],
  itemMovement: [],
  sellThroughAnalysis: [],
  sellThroughReceiptBatch: [],
  sellThroughSkuSummary: [],
  sellThroughDepletionDrillDown: [],
  branchOrderFillRate: [],
  branchOrderFillRateSummary: [],
  branchOrderFillRateByBranch: [],
  branchOrderFillRateDrilldown: [],
  branchOrderFillRateTopShortages: [],
  branchTransfers: [],
  branchTransfersSummary: [],
  branchTransfersBalance: [],
  branchTransfersCorridor: [],
  branchTransfersInTransit: [],
  branchTransfersTopSkus: [],
  branchTransfersDrilldown: [],
  branchTransfersDestStockAging: [],
  loadingImbalances: false,
  errorImbalances: null,
  kpiSalesTransactions: [],
  kpiSalesPeriodDays: 1,
  loadingStock: false,
  loadingMovements: false,
  loadingBatchExpiry: false,
  loadingBatchExpiryNeo: false,
  loadingBranches: false, 
  loadingTotalStockValueByBranch: false,
  loadingStockHealth: false,
  loadingCriticalStockouts: false,
  loadingSlowMovingStock: false,
  loadingStockVsMovement: false,
  loadingItemMovement: false,
  loadingKPISalesTransactions: false,
  loadingSellThroughAnalysis: false,
  loadingBranchOrderFillRate: false,
  loadingBranchTransfers: false,
  errorBranches: null,
  errorStock: null,
  errorMovements: null,
  errorBatchExpiry: null,
  errorBatchExpiryNeo: null,
  errorTotalStockValueByBranch: null,
  errorStockHealth: null,
  errorCriticalStockouts: null,
  errorSlowMovingStock: null,
  errorStockVsMovement: null,
  errorItemMovement: null,
  errorKPISalesTransactions: null,
  errorSellThroughAnalysis: null,
  errorBranchOrderFillRate: null,
  errorBranchTransfers: null,
  filters: defaultFilters(persistedBranch),
  appliedFilters: defaultFilters(persistedBranch),
};

const StockInventorySlice = createSlice({
  name: "StockInventory",
  initialState,
  reducers: {
    resetInventoryState: () => initialState,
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
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);

          state.filters.startDate = formatDMY(yesterday);
          state.filters.endDate = formatDMY(yesterday);
          break;
        }

        case "Last 7 Days": {
          const end = new Date();
          const start = new Date();

          start.setDate(end.getDate() - 6);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);
          break;
        }

        case "This Week": {
          const today = new Date();
          const start = new Date(today);

          const day = start.getDay();
          const diff = day === 0 ? 6 : day - 1;

          start.setDate(start.getDate() - diff);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(today);
          break;
        }

        case "Last Week": {
          const today = new Date();
          // Current week Monday
          const currentWeekStart = new Date(today);
          const day = currentWeekStart.getDay();
          const diff = day === 0 ? 6 : day - 1;
          currentWeekStart.setDate(currentWeekStart.getDate() - diff);
          // Previous week Monday
          const start = new Date(currentWeekStart);
          start.setDate(start.getDate() - 7);
          // Previous week Sunday
          const end = new Date(currentWeekStart);
          end.setDate(end.getDate() - 1);
          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);
          break;
        }

        case "Month To Date":
        case "Month to Date":
        case "This Month": {
          const today = new Date();
          const start = new Date(today.getFullYear(), today.getMonth(), 1);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(today);
          break;
        }

        case "Month To Yesterday":
        case "Month to Yesterday": {
          const { start, end } = getMonthToYesterdayBounds();

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);
          break;
        }

        case "Last Month": {
          const today = new Date();

          const start = new Date(
            today.getFullYear(),
            today.getMonth() - 1,
            1
          );

          const end = new Date(
            today.getFullYear(),
            today.getMonth(),
            0
          );

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(end);
          break;
        }

        case "This Year":
        case "Year To Date":
        case "Year to Date": {
          const today = new Date();
          const start = new Date(today.getFullYear(), 0, 1);

          state.filters.startDate = formatDMY(start);
          state.filters.endDate = formatDMY(today);
          break;
        }

        case "Year To Yesterday":
        case "Year to Yesterday": {
          const today = new Date();
          const start = new Date(today.getFullYear(), 0, 1);
          const end = new Date(today);
          end.setDate(end.getDate() - 1);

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

        case "Custom":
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
    applyFilters: (state, action) => {
      if (action.payload && typeof action.payload === "object") {
        state.filters = {
          ...state.filters,
          ...action.payload,
        };
      }
      state.appliedFilters = { ...state.filters };
    },
    syncDraftFilters: (state) => {
      state.filters = { ...state.appliedFilters };
    },
    resetFilters: (state) => {
      const defaults = defaultFilters(0);
      state.filters = { ...defaults };
      state.appliedFilters = { ...defaults };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDailyClosingStock.pending, (state) => {
        state.loadingStock = true;
        state.errorStock = null;
      })

      .addCase(fetchDailyClosingStock.fulfilled, (state, action) => {
        state.loadingStock = false;
        state.dailyClosingStock = action.payload;
      })

      .addCase(fetchDailyClosingStock.rejected, (state, action) => {
        state.loadingStock = false;

        state.errorStock =
          action.payload?.message ||
          action.payload?.error ||
          action.error?.message ||
          null;
      });

    builder.addCase(fetchStockMovements.pending, (state) => {
        state.loadingMovements = true;
        state.errorMovements = null;
      })

      .addCase(fetchStockMovements.fulfilled, (state, action) => {
        state.loadingMovements = false;
        state.stockMovements = action.payload;
      })

      .addCase(fetchStockMovements.rejected, (state, action) => {
        state.loadingMovements = false;
        state.stockMovements = [];
        state.errorMovements = getErrorMessage(
          action.payload || action.error,
          "Failed to load stock movements"
        );
      });

    builder.addCase(fetchStockInventoryKPIs.rejected, (state, action) => {
      const msg = getErrorMessage(action.payload || action.error, "Failed to fetch stock/inventory KPIs!");
      state.errorStock = msg;
      state.errorMovements = msg;
    });

    builder.addCase(fetchBatchExpiry.pending, (state) => {
        state.loadingBatchExpiry = true;
        state.errorBatchExpiry = null;
      })
      .addCase(fetchBatchExpiry.fulfilled, (state, action) => {
        state.loadingBatchExpiry = false;
        state.batchExpiry = action.payload;
      })
      .addCase(fetchBatchExpiry.rejected, (state, action) => {
        state.loadingBatchExpiry = false;
        state.batchExpiry = [];
        state.errorBatchExpiry = getErrorMessage(
          action.payload || action.error,
          "Failed to load batch expiry data"
        );
      });

    builder.addCase(fetchBatchExpiryNeo.pending, (state) => {
        state.loadingBatchExpiryNeo = true;
        state.errorBatchExpiryNeo = null;
      })
      .addCase(fetchBatchExpiryNeo.fulfilled, (state, action) => {
        state.loadingBatchExpiryNeo = false;
        state.batchExpiryNeo = action.payload;
      })
      .addCase(fetchBatchExpiryNeo.rejected, (state, action) => {
        state.loadingBatchExpiryNeo = false;
        state.batchExpiryNeo = [];
        state.errorBatchExpiryNeo = getErrorMessage(
          action.payload || action.error,
          "Failed to load batch expiry records"
        );
      });

    builder.addCase(fetchBranches.pending, (state) => {
        state.loadingBranches = true;
        state.errorBranches = null;
      })
      .addCase(fetchBranches.fulfilled, (state, action) => {
        state.loadingBranches = false;

        const branchList = action.payload?.result || action.payload || [];
        state.branches = branchList.map((branch) => ({
          branchCode: branch.bcode ?? branch.branchCode ?? branch.branch_ID,
          branchName: cleanBranchName(branch.brancH_NAME ?? branch.branchName ?? branch.branch_name),
        }));
        saveCachedBranches(state.branches);
      })

      .addCase(fetchBranches.rejected, (state, action) => {
        state.loadingBranches = false;
        state.errorBranches = getErrorMessage(
          action.payload || action.error,
          "Failed to load branches"
        );
      });

    builder
      .addCase(fetchKPITotalStockValueByBranch.pending, (state) => {
        state.loadingTotalStockValueByBranch = true;
        state.errorTotalStockValueByBranch = null;
      })
      .addCase(fetchKPITotalStockValueByBranch.fulfilled, (state, action) => {
        state.loadingTotalStockValueByBranch = false;
        state.totalStockValueByBranch = action.payload;
      })
      .addCase(fetchKPITotalStockValueByBranch.rejected, (state, action) => {
        state.loadingTotalStockValueByBranch = false;
        state.totalStockValueByBranch = [];
        state.errorTotalStockValueByBranch = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch total stock value by branch"
        );
      });

    builder
      .addCase(fetchKPIStockHealth.pending, (state) => {
        state.loadingStockHealth = true;
        state.errorStockHealth = null;
      })
      .addCase(fetchKPIStockHealth.fulfilled, (state, action) => {
        state.loadingStockHealth = false;
        state.stockHealth = action.payload;
      })
      .addCase(fetchKPIStockHealth.rejected, (state, action) => {
        state.loadingStockHealth = false;
        state.stockHealth = [];
        state.errorStockHealth = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch stock health KPI"
        );
      });

    builder
      .addCase(fetchKPICriticalStockouts.pending, (state) => {
        state.loadingCriticalStockouts = true;
        state.errorCriticalStockouts = null;
      })
      .addCase(fetchKPICriticalStockouts.fulfilled, (state, action) => {
        state.loadingCriticalStockouts = false;
        state.criticalStockouts = action.payload;
      })
      .addCase(fetchKPICriticalStockouts.rejected, (state, action) => {
        state.loadingCriticalStockouts = false;
        state.criticalStockouts = [];
        state.errorCriticalStockouts = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch critical stockouts"
        );
      });

    builder
      .addCase(fetchKPISlowMovingStock.pending, (state) => {
        state.loadingSlowMovingStock = true;
        state.errorSlowMovingStock = null;
      })
      .addCase(fetchKPISlowMovingStock.fulfilled, (state, action) => {
        state.loadingSlowMovingStock = false;
        state.slowMovingStock = action.payload || [];
      })
      .addCase(fetchKPISlowMovingStock.rejected, (state, action) => {
        state.loadingSlowMovingStock = false;
        state.slowMovingStock = [];
        state.errorSlowMovingStock = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch slow moving stock"
        );
      });

    builder
      .addCase(fetchKPIImbalances.pending, (state) => {
        state.loadingImbalances = true;
        state.errorImbalances = null;
      })
      .addCase(fetchKPIImbalances.fulfilled, (state, action) => {
        state.loadingImbalances = false;
        state.imbalances = action.payload || [];
      })
      .addCase(fetchKPIImbalances.rejected, (state, action) => {
        state.loadingImbalances = false;
        state.imbalances = [];
        state.errorImbalances = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch branch imbalances"
        );
      });

    builder
      .addCase(fetchKPIStockVsMovement.pending, (state) => {
        state.loadingStockVsMovement = true;
        state.errorStockVsMovement = null;
      })
      .addCase(fetchKPIStockVsMovement.fulfilled, (state, action) => {
        state.loadingStockVsMovement = false;
        state.stockVsMovement = action.payload || [];
      })
      .addCase(fetchKPIStockVsMovement.rejected, (state, action) => {
        state.loadingStockVsMovement = false;
        state.stockVsMovement = [];
        state.errorStockVsMovement = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch stock vs movement"
        );
      });

    builder
      .addCase(fetchKPIItemMovement.pending, (state) => {
        state.loadingItemMovement = true;
        state.errorItemMovement = null;
      })
      .addCase(fetchKPIItemMovement.fulfilled, (state, action) => {
        state.loadingItemMovement = false;
        state.itemMovement = action.payload || [];
      })
      .addCase(fetchKPIItemMovement.rejected, (state, action) => {
        state.loadingItemMovement = false;
        state.itemMovement = [];
        state.errorItemMovement = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch item movement"
        );
      });

    builder
      .addCase(fetchKPISalesTransactions.pending, (state) => {
        state.loadingKPISalesTransactions = true;
        state.errorKPISalesTransactions = null;
      })
      .addCase(fetchKPISalesTransactions.fulfilled, (state, action) => {
        state.loadingKPISalesTransactions = false;
        if (action.payload && typeof action.payload === "object" && !Array.isArray(action.payload)) {
          state.kpiSalesTransactions = action.payload.data || [];
          state.kpiSalesPeriodDays = action.payload.periodDays || 1;
        } else {
          state.kpiSalesTransactions = action.payload || [];
          state.kpiSalesPeriodDays = 1;
        }
      })
      .addCase(fetchKPISalesTransactions.rejected, (state, action) => {
        state.loadingKPISalesTransactions = false;
        state.kpiSalesTransactions = [];
        state.errorKPISalesTransactions = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch sales transactions KPI"
        );
      });

    // Sell-Through Analysis
    builder
      .addCase(fetchKPISellThroughAnalysis.pending, (state) => {
        state.loadingSellThroughAnalysis = true;
        state.errorSellThroughAnalysis = null;
      })
      .addCase(fetchKPISellThroughAnalysis.fulfilled, (state, action) => {
        state.loadingSellThroughAnalysis = false;
        const { groupBy, data } = action.payload || {};
        const rows = data || [];
        state.sellThroughAnalysis = rows;
        switch (groupBy) {
          case "RECEIPT_BATCH":
            state.sellThroughReceiptBatch = rows;
            break;
          case "SKU_SUMMARY":
            state.sellThroughSkuSummary = rows;
            break;
          case "DEPLETION_DRILLDOWN":
            state.sellThroughDepletionDrillDown = rows;
            break;
          default:
            break;
        }
      })
      .addCase(fetchKPISellThroughAnalysis.rejected, (state, action) => {
        state.loadingSellThroughAnalysis = false;
        const groupBy = String(action.meta?.arg?.GroupBy || action.meta?.arg?.groupBy || "").toUpperCase();
        if (groupBy === "RECEIPT_BATCH") state.sellThroughReceiptBatch = [];
        else if (groupBy === "SKU_SUMMARY") state.sellThroughSkuSummary = [];
        else if (groupBy === "DEPLETION_DRILLDOWN") state.sellThroughDepletionDrillDown = [];
        state.errorSellThroughAnalysis = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch sell-through analysis"
        );
      });

    // Branch Order Fill Rate
    builder
      .addCase(fetchKPIBranchOrderFillRate.pending, (state) => {
        state.loadingBranchOrderFillRate = true;
        state.errorBranchOrderFillRate = null;
      })
      .addCase(fetchKPIBranchOrderFillRate.fulfilled, (state, action) => {
        state.loadingBranchOrderFillRate = false;
        const { groupBy, data } = action.payload || {};
        const rows = data || [];
        state.branchOrderFillRate = rows;
        switch (groupBy) {
          case "SUMMARY":
            state.branchOrderFillRateSummary = rows;
            break;
          case "BRANCH_OFR":
            state.branchOrderFillRateByBranch = rows;
            break;
          case "ORDER_DRILLDOWN":
            state.branchOrderFillRateDrilldown = rows;
            break;
          case "TOP_SHORTAGES":
            state.branchOrderFillRateTopShortages = rows;
            break;
          default:
            break;
        }
      })
      .addCase(fetchKPIBranchOrderFillRate.rejected, (state, action) => {
        state.loadingBranchOrderFillRate = false;
        const groupBy = String(action.meta?.arg?.GroupBy || action.meta?.arg?.groupBy || "").toUpperCase();
        if (groupBy === "SUMMARY") state.branchOrderFillRateSummary = [];
        else if (groupBy === "BRANCH_OFR") state.branchOrderFillRateByBranch = [];
        else if (groupBy === "ORDER_DRILLDOWN") state.branchOrderFillRateDrilldown = [];
        else if (groupBy === "TOP_SHORTAGES") state.branchOrderFillRateTopShortages = [];
        state.errorBranchOrderFillRate = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch branch order fill rate"
        );
      });

    // Branch Transfers
    builder
      .addCase(fetchKPIBranchTransfers.pending, (state) => {
        state.loadingBranchTransfers = true;
        state.errorBranchTransfers = null;
      })
      .addCase(fetchKPIBranchTransfers.fulfilled, (state, action) => {
        state.loadingBranchTransfers = false;
        const { groupBy, data } = action.payload || {};
        const rows = data || [];
        state.branchTransfers = rows;
        switch (groupBy) {
          case "SUMMARY":
            state.branchTransfersSummary = rows;
            break;
          case "BRANCH_BALANCE":
            state.branchTransfersBalance = rows;
            break;
          case "CORRIDOR":
            state.branchTransfersCorridor = rows;
            break;
          case "IN_TRANSIT":
            state.branchTransfersInTransit = rows;
            break;
          case "TOP_SKUS":
            state.branchTransfersTopSkus = rows;
            break;
          case "DRILLDOWN":
            state.branchTransfersDrilldown = rows;
            break;
          case "DEST_STOCK_AGING":
            state.branchTransfersDestStockAging = rows;
            break;
          default:
            break;
        }
      })
      .addCase(fetchKPIBranchTransfers.rejected, (state, action) => {
        state.loadingBranchTransfers = false;
        const groupBy = String(action.meta?.arg?.GroupBy || action.meta?.arg?.groupBy || "").toUpperCase();
        if (groupBy === "SUMMARY") state.branchTransfersSummary = [];
        else if (groupBy === "BRANCH_BALANCE") state.branchTransfersBalance = [];
        else if (groupBy === "CORRIDOR") state.branchTransfersCorridor = [];
        else if (groupBy === "IN_TRANSIT") state.branchTransfersInTransit = [];
        else if (groupBy === "TOP_SKUS") state.branchTransfersTopSkus = [];
        else if (groupBy === "DRILLDOWN") state.branchTransfersDrilldown = [];
        else if (groupBy === "DEST_STOCK_AGING") state.branchTransfersDestStockAging = [];
        state.errorBranchTransfers = getErrorMessage(
          action.payload || action.error,
          "Failed to fetch branch transfers"
        );
      });
  },
});

export const {
  resetInventoryState,
  setBranch,
  setDateRange,
  setStartDate,
  setEndDate,
  applyFilters,
  syncDraftFilters,
  resetFilters,
} = StockInventorySlice.actions;

export default StockInventorySlice.reducer;