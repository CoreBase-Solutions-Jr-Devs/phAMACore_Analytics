import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  getInventoryProfitSummaryUser as getInventoryProfitSummaryUserApi,
  getAccountBalance as getAccountBalanceApi,
  getCashbookSummary as getCashbookSummaryApi,
  getKPIPurchases as getKPIPurchasesApi,
  getKPISalesTransactions as getKPISalesTransactionsApi,
  getKPIStockHealth as getKPIStockHealthApi,
  getStockConversionTrend as getStockConversionTrendApi,
  getOutputVATAnalysis as getOutputVATAnalysisApi,
} from "../../helpers/fakebackend_helper";
import { getMonthlyRanges } from "../../pages/utils/dateHelper";
import { toList, pick, num, metric } from "../../pages/utils/apiRow";
import { getErrorMessage } from "../../pages/utils/errorHelper";

// GET INVENTORY PROFIT SUMMARY USER / METRICS
export const getInventoryProfitSummaryUser = createAsyncThunk(
  "dashboardMyBusiness/getInventoryProfitSummaryUser",
  async (params = { clientid: 1 }, { rejectWithValue }) => {
    try {
      const response = await getInventoryProfitSummaryUserApi(params);
      return response.data ?? response;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch inventory profit summary!")
      );
    }
  }
);

// GET ACCOUNT BALANCE
export const getAccountBalance = createAsyncThunk(
  "dashboardMyBusiness/getAccountBalance",
  async (params = { clientid: 1 }, { rejectWithValue }) => {
    try {
      const response = await getAccountBalanceApi(params);
      return response.data ?? response;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch account balance!")
      );
    }
  }
);

// GET CASHBOOK SUMMARY
export const getCashbookSummary = createAsyncThunk(
  "dashboardMyBusiness/getCashbookSummary",
  async (
    params = {
      clientid: 1,
      GroupBy: "SUMMARY",
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await getCashbookSummaryApi(params);
      return response.data ?? response;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch cashbook summary!")
      );
    }
  }
);

/**
 * MONTHLY TREND for the Revenue, Stock/Purchases and Sales/Collections charts.
 * One bucket per calendar month inside the filter range, so Month to Date
 * needs a single month of data instead of every month of the year.
 */
export const fetchMonthlyTrend = createAsyncThunk(
  "dashboardMyBusiness/fetchMonthlyTrend",
  async ({ startDate, endDate, branch = null } = {}, { rejectWithValue }) => {
    try {
      const months = getMonthlyRanges(startDate, endDate);
      const branchcode = branch ?? 0;
      const rangeStart = months[0].startDate;
      const rangeEnd = months[months.length - 1].endDate;
      const optional = (promise) => promise.then(toList).catch(() => null);

      const [sales, cashbook, purchases, stock] = await Promise.all([
        Promise.all(months.map((m) =>
          getInventoryProfitSummaryUserApi({
            clientid: 1, StartDate: m.startDate, EndDate: m.endDate, branchcode, GroupBy: "BRANCH",
          }).then(toList)
        )),
        Promise.all(months.map((m) => optional(
          getCashbookSummaryApi({
            clientid: 1, StartDate: m.startDate, EndDate: m.endDate, branchcode, GroupBy: "SUMMARY",
          })
        ))),
        optional(getKPIPurchasesApi({
          clientid: 1, startDate: rangeStart, endDate: rangeEnd, branchcode, GroupBy: "MONTHLY",
        })),
        Promise.all(months.map((m) => optional(
          getKPIStockHealthApi({
            clientid: 1, AsOfDate: m.endDate, branchcode, GroupBy: "SUMMARY", whichcost: 1,
          })
        ))),
      ]);

      const sum = (rows, ...fields) => rows.reduce((total, r) => total + num(pick(r, ...fields)), 0);
      const lastStockRows = stock[stock.length - 1] || [];

      return {
        stockAsOf: pick(lastStockRows[0], "as_of_date") ?? null,
        months: months.map((m, i) => {
          const rows = branch
            ? sales[i].filter((r) => String(pick(r, "BranchCode")) === String(branch))
            : sales[i];
          const bought = (purchases || []).find((r) => pick(r, "year_month") === m.key);
          const revenue = sum(rows, "SalesValueExcl");
          const salesIncl = sum(rows, "SalesValueIncl");
          const taxAmount = sum(rows, "TaxAmount");
          const cost = sum(rows, "CostValue");
          const stockRows = stock[i];

          return {
            ...m,
            revenue,
            salesIncl: salesIncl || revenue + taxAmount,
            taxAmount,
            cost,
            grossProfit: revenue - cost,
            units: sum(rows, "UnitsSold"),
            collections: cashbook[i] ? metric(cashbook[i], "Total Collections") : null,
            purchases: purchases ? num(pick(bought, "net_purchases_excl")) : null,
            stockValue: stockRows && stockRows.length ? sum(stockRows, "total_stock_value") : null,
          };
        }),
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch monthly trend!")
      );
    }
  }
);

// SALES BY TRANSACTION TYPE (Sales Composition + VAT Breakdown share this one call)
export const fetchSalesByType = createAsyncThunk(
  "dashboardMyBusiness/fetchSalesByType",
  async ({ startDate, endDate, branch = null } = {}, { rejectWithValue }) => {
    try {
      const params = { clientid: 1, startDate, endDate, GroupBy: "TYPE" };
      if (branch) params.branchcode = branch;
      return toList(await getKPISalesTransactionsApi(params));
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch sales by type!")
      );
    }
  }
);

// Stock Conversion Trend
export const fetchStockConversionTrend = createAsyncThunk(
  "dashboardMyBusiness/fetchStockConversionTrend",
  async ({ startDate, endDate, StartDate, EndDate, branch = null, branchcode = null, whichcost = 1, GroupBy = "MONTHLY", IncludeBlocked = true } = {}, { rejectWithValue }) => {
    try {
      const params = { clientid: 1, StartDate: StartDate ?? startDate, EndDate: EndDate ?? endDate, whichcost, GroupBy, IncludeBlocked };
      const resolvedBranch = branchcode ?? branch;
      if (resolvedBranch) params.branchcode = resolvedBranch;
      return toList(await getStockConversionTrendApi(params));
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch stock conversion trend!")
      );
    }
  }
);

// Output VAT Analysis (single-mode call)
export const fetchOutputVATAnalysis = createAsyncThunk(
  "dashboardMyBusiness/fetchOutputVATAnalysis",
  async ({ startDate, endDate, StartDate, EndDate, branch = null, branchcode = null, GroupBy = "MONTHLY", TaxCode, TopN } = {}, { rejectWithValue }) => {
    try {
      const params = { clientid: 1, StartDate: StartDate ?? startDate, EndDate: EndDate ?? endDate, GroupBy };
      const resolvedBranch = branchcode ?? branch;
      if (resolvedBranch) params.branchcode = resolvedBranch;
      if (TaxCode) params.TaxCode = TaxCode;
      if (TopN != null) params.TopN = TopN;
      return toList(await getOutputVATAnalysisApi(params));
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch output VAT analysis!")
      );
    }
  }
);

// Output VAT Breakdown bundle (SUMMARY + MONTHLY + TAX_CODE + BRANCH in parallel)
export const fetchVATBreakdown = createAsyncThunk(
  "dashboardMyBusiness/fetchVATBreakdown",
  async ({ startDate, endDate, StartDate, EndDate, branch = null, branchcode = null, TaxCode } = {}, { rejectWithValue }) => {
    try {
      const base = { clientid: 1, StartDate: StartDate ?? startDate, EndDate: EndDate ?? endDate };
      const resolvedBranch = branchcode ?? branch;
      if (resolvedBranch) base.branchcode = resolvedBranch;
      if (TaxCode) base.TaxCode = TaxCode;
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
      if (summary.error && monthly.error && byTaxCode.error && byBranch.error) {
        return rejectWithValue(summary.error || "Failed to fetch VAT breakdown!");
      }
      return {
        summary: summary.data,
        monthly: monthly.data,
        byTaxCode: byTaxCode.data,
        byBranch: byBranch.data,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch VAT breakdown!")
      );
    }
  }
);

// Stock Conversion Trend — Branch comparison table (GroupBy = BRANCH)
export const fetchStockConversionByBranch = createAsyncThunk(
  "dashboardMyBusiness/fetchStockConversionByBranch",
  async ({ startDate, endDate, StartDate, EndDate, whichcost = 1, IncludeBlocked = true } = {}, { rejectWithValue }) => {
    try {
      const params = {
        clientid: 1,
        StartDate: StartDate ?? startDate,
        EndDate: EndDate ?? endDate,
        whichcost,
        GroupBy: "BRANCH",
        IncludeBlocked,
      };
      return toList(await getStockConversionTrendApi(params));
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch branch stock conversion!")
      );
    }
  }
);

// Group & Branch Profitability (GroupBy = BRANCH)
export const fetchBranchProfitability = createAsyncThunk(
  "dashboardMyBusiness/fetchBranchProfitability",
  async ({ startDate, endDate, StartDate, EndDate, branch = null, branchcode = null, Basis = "Avg Cost" } = {}, { rejectWithValue }) => {
    try {
      const resolvedBranch = branchcode ?? branch ?? 0;
      const params = {
        clientid: 1,
        StartDate: StartDate ?? startDate,
        EndDate: EndDate ?? endDate,
        branchcode: resolvedBranch,
        GroupBy: "BRANCH",
        Basis,
      };
      return toList(await getInventoryProfitSummaryUserApi(params));
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch branch profitability!")
      );
    }
  }
);

// Shared Customer Aging (PowerBIAccountBalance Mode = AGING) used by SalesComposition + ReceivablesAgeing
export const fetchCustomerAging = createAsyncThunk(
  "dashboardMyBusiness/fetchCustomerAging",
  async ({ endDate, DateTo, branch = null, branchcode = null } = {}, { rejectWithValue }) => {
    try {
      const resolvedBranch = branchcode ?? branch ?? 0;
      const params = {
        clientid: 1,
        Mode: "AGING",
        AccountType: "CUSTOMER",
        branchcode: resolvedBranch,
        DateTo: DateTo ?? endDate,
        IncludeZeroBal: false,
      };
      return toList(await getAccountBalanceApi(params));
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch customer aging!")
      );
    }
  }
);

// Aliases for fetch naming convention
export const fetchInventoryProfitSummaryUser = getInventoryProfitSummaryUser;
export const fetchAccountBalance = getAccountBalance;
export const fetchCashbookSummary = getCashbookSummary;
