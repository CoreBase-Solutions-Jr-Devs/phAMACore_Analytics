import { useMemo } from "react";

const usePurchases = (
  KPIPurchases = [],
  KPISummary = [],
  KPICategory = [],
  KPISupplier = [],
  KPIBranch = [],
  KPIType = [],

  KPIMaverickSpend = [],
  KPIMaverickSpendSummary = [],
  KPIMaverickSpendSupplier = [],
  KPIMaverickSpendBranch = [],
  KPIMaverickSpendOffPOInvoices = [],
  KPIMaverickSpendPOPriceVariance = [],

  KPIPriceAlerts = [],
  KPIPriceAlertsSummary = [],
  KPIPriceAlertsItems = [],
  KPIPriceAlertsHistory = [],

  KPILeadTime = [],
  KPILeadTimeSummary = [],
  KPILeadTimeSupplier = [],
  KPILeadTimePODetails = [],
  KPILeadTimeMonth = [],
  KPILeadTimeBranch = [],

  GoodsReceived = [],
  LastYearGoodsReceived = [],

  ActualSpend = [],

  LastYearActualSpend = [],

 kpiOverdueAccountsSummary = [],
  kpiOverdueAccountsDetail = [],
  kpiOverdueAccountsAging = [],

  KPISupplierOrderFillRateSummary = [],
  KPISupplierOrderFillRateSupplierOFR = [],
  KPISupplierOrderFillRateOrderDrilldown = [],
  KPISupplierOrderFillRateBranch = [],

  KPISupplierReturnsSummary = [],
  KPISupplierReturnsSupplier = [],
  KPISupplierReturnsDrilldown = [],
  KPISupplierReturnsBranch = [],
  KPISupplierReturnsSKU = [],
  KPISupplierReturnsReason = [],

  KPIConsolidatedLPOReviewConsolidatedList = [],
  KPIConsolidatedLPOReviewSummary = [],
  KPIConsolidatedLPOReviewSupplier = [],
  KPIConsolidatedLPOReviewBranch = [],
  KPIConsolidatedLPOReviewDrilldown = [],

  KPIBestPricePerSupplierItemMatrix = [],
  KPIBestPricePerSupplierSupplierScorecard = [],
  KPIBestPricePerSupplierBestPriceCatalog = [],
  KPIBestPricePerSupplierProposedHistorical = [],

  filters = {},
) => {
  const formatAmount = (value) => {
    if (value === null || value === undefined) return "0";

    const abs = Math.abs(value);

    if (abs >= 1_000_000_000) {
      return (value / 1_000_000_000).toFixed(1) + "B";
    }

    if (abs >= 1_000_000) {
      return (value / 1_000_000).toFixed(1) + "M";
    }

    if (abs >= 1_000) {
      return (value / 1_000).toFixed(1) + "K";
    }

    return value % 1 === 0 ? value.toFixed(0) : value.toFixed(2);
  };

  const purchaseSummary = KPISummary?.[0] || {};
  const totalSpend = Number(purchaseSummary.gross_purchases_excl || 0);
  // ============================================================
  // AVERAGE LEAD TIME
  // ============================================================
  const priceAlertSummary = KPIPriceAlertsSummary?.[0] || {};

  const priceAlerts = Number(priceAlertSummary.alert_items_count || 0);

  const maverickSpendSummary = KPIMaverickSpendSummary?.[0] || {};

  const maverickSpend = Number(maverickSpendSummary.maverick_off_po_spend || 0);

  const maverickSpendPercentage = Number(
    maverickSpendSummary.maverick_spend_perc || 0,
  );

  const leadTimeSummary = KPILeadTimeSummary?.[0] || {};

  const avgLeadTime = Number(leadTimeSummary.avg_lead_time_days || 0);
  const branchData = useMemo(() => {
    const grouped = (KPIBranch || []).reduce((acc, item) => {
      const group = (item?.branch_name || "UNKNOWN BRANCH").replace(
        /^AXCESS PHARMACY\s*-\s*/i,
        "",
      );
      const spend = Number(item?.net_purchases_incl || 0);

      if (!acc[group]) {
        acc[group] = 0;
      }

      acc[group] += spend;

      return acc;
    }, {});

    const amounts = Object.values(grouped);

    return {
      categories: Object.keys(grouped),

      series: amounts.map((spend) =>
        totalSpend > 0 ? (spend / totalSpend) * 100 : 0,
      ),

      amounts: amounts,
    };
  }, [KPIBranch, totalSpend]);

  // ============================================================
  // SPEND BY SUPPLIER
  // Groups purchase-order spend by supplier
  // ============================================================
  const spendBySupplier = KPISupplier || [];

  // ============================================================
  // TOP 7 SUPPLIERS
  // ============================================================
  // const topSuppliers = useMemo(() => {

  //   return Object.entries(spendBySupplier)
  //     .sort((a, b) => b[1] - a[1])
  //     .slice(0, 7)
  //     .map(([name, value]) => ({
  //       name,
  //       value,
  //     }));

  // }, [spendBySupplier]);

  // ============================================================
  // TOP 2 SUPPLIERS
  // ============================================================
  // const top2Suppliers = useMemo(() => {

  //   return Object.entries(spendBySupplier)
  //     .sort((a, b) => b[1] - a[1])
  //     .slice(0, 2)
  //     .map(([name, value]) => ({
  //       name,
  //       value,
  //     }));

  // }, [spendBySupplier]);

  // ============================================================
  // BOTTOM 7 SUPPLIERS
  // ============================================================
  // const bottomSuppliers = useMemo(() => {

  //   return Object.entries(spendBySupplier)
  //     .sort((a, b) => a[1] - b[1])
  //     .slice(0, 7)
  //     .map(([name, value]) => ({
  //       name,
  //       value,
  //     }));

  // }, [spendBySupplier]);

  // ============================================================
  // SPEND BY BRANCH
  // Groups purchase-order spend by branch
  // ============================================================
  const spendByCategory = KPICategory || [];

  const categoryTotals = spendByCategory.reduce(
    (totals, item) => ({
      grossPurchases:
        totals.grossPurchases + Number(item.gross_purchases_excl || 0),
      purchaseReturns:
        totals.purchaseReturns + Number(item.purchase_returns_excl || 0),
      netPurchasesIncl:
        totals.netPurchasesIncl + Number(item.net_purchases_incl || 0),
      uniqueItems: totals.uniqueItems + Number(item.unique_items || 0),
    }),
    {
      grossPurchases: 0,
      purchaseReturns: 0,
      netPurchasesIncl: 0,
      uniqueItems: 0,
    },
  );

  // ============================================================
  // YEAR-TO-DATE ACTUAL SPEND CHART

  // ============================================================
  const actualSpendChart = useMemo(() => {
    const now = new Date();

    const currentYear = now.getFullYear();
    const lastYear = currentYear - 1;

    let endDate = now;

    if (filters?.endDate) {
      const [day, month, year] = filters.endDate.split("/").map(Number);
      endDate = new Date(year, month - 1, day);
    }

    const months = Array.from({ length: 12 }, (_, i) =>
      new Date(2000, i, 1).toLocaleString("en-US", {
        month: "short",
      }),
    );

    const createMonthlyMap = () =>
      Object.fromEntries(months.map((month) => [month, 0]));

    const currentYearGrossMap = createMonthlyMap();
    const currentYearNetMap = createMonthlyMap();
    const currentYearReturnsMap = createMonthlyMap();

    const lastYearGrossMap = createMonthlyMap();
    const lastYearNetMap = createMonthlyMap();
    const lastYearReturnsMap = createMonthlyMap();
    const currentYearReturnRateMap = createMonthlyMap();
    const lastYearReturnRateMap = createMonthlyMap();
    // CURRENT YEAR
    (ActualSpend || []).forEach((item) => {
      if (!item?.year || !item?.month) return;
      if (Number(item.year) !== currentYear) return;

      const month = months[Number(item.month) - 1];

      if (!month) return;
      currentYearReturnRateMap[month] = Number(item.return_rate_perc || 0);
      currentYearGrossMap[month] += Number(item.gross_purchases_excl || 0);
      currentYearNetMap[month] += Number(item.net_purchases_excl || 0);
      currentYearReturnsMap[month] += Number(item.purchase_returns_excl || 0);
    });

    // LAST YEAR
    (LastYearActualSpend || []).forEach((item) => {
      if (!item?.year || !item?.month) return;
      if (Number(item.year) !== lastYear) return;

      const month = months[Number(item.month) - 1];

      if (!month) return;
      lastYearReturnRateMap[month] = Number(item.return_rate_perc || 0);
      lastYearGrossMap[month] += Number(item.gross_purchases_excl || 0);
      lastYearNetMap[month] += Number(item.net_purchases_excl || 0);
      lastYearReturnsMap[month] += Number(item.purchase_returns_excl || 0);
    });

    return {
      categories: months,

      series: [
        {
          name: `${currentYear} Net Purchases`,
          data: months.map((month) => currentYearNetMap[month]),
        },
        {
          name: `${lastYear} Net Purchases`,
          data: months.map((month) => lastYearNetMap[month]),
        },
      ],
      grossPurchases: [
      months.map((month) => currentYearGrossMap[month]),
      months.map((month) => lastYearGrossMap[month]),
    ],

    purchaseReturns: [
      months.map((month) => currentYearReturnsMap[month]),
      months.map((month) => lastYearReturnsMap[month]),
    ],

    returnRate: [
      months.map((month) => currentYearReturnRateMap[month]),
      months.map((month) => lastYearReturnRateMap[month]),
    ],
    };
  }, [ActualSpend, LastYearActualSpend, filters]);

  // ============================================================
  // MONTH-TO-DATE SPEND CHART
  //
  // Creates daily spend from the first day
  // of the current month up to today.
  // ============================================================
  const monthToDateChart = useMemo(() => {
    const now = new Date();

    const currentYear = now.getFullYear();
    const lastYear = currentYear - 1;

    const currentMonth = now.getMonth();
    const today = now.getDate();

    // Days 1 -> today
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const DAYS = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    // Maps for current year and last year
    const currentYearMap = DAYS.reduce((acc, day) => {
      acc[day] = 0;
      return acc;
    }, {});

    const lastYearMap = DAYS.reduce((acc, day) => {
      acc[day] = 0;
      return acc;
    }, {});

    // =========================
    // CURRENT YEAR
    // =========================
    (GoodsReceived || []).forEach((item) => {
      if (!item?.received_date) return;

      const date = new Date(item.received_date);

      if (
        date.getFullYear() !== currentYear ||
        date.getMonth() !== currentMonth
      ) {
        return;
      }

      const day = date.getDate();

      if (currentYearMap[day] !== undefined) {
        currentYearMap[day] += Number(item?.total_grn_value || 0);
      }
    });

    // =========================
    // LAST YEAR
    // =========================
    (LastYearGoodsReceived || []).forEach((item) => {
      if (!item?.received_date) return;

      const date = new Date(item.received_date);

      if (date.getFullYear() !== lastYear || date.getMonth() !== currentMonth) {
        return;
      }

      const day = date.getDate();

      if (lastYearMap[day] !== undefined) {
        lastYearMap[day] += Number(item?.total_grn_value || 0);
      }
    });
    const currentYearTotal = Object.values(currentYearMap).reduce(
      (sum, value) => sum + value,
      0,
    );

    const lastYearTotal = Object.values(lastYearMap).reduce(
      (sum, value) => sum + value,
      0,
    );

    return {
      categories: DAYS.map(String),

      series: [
        {
          name: `${currentYear}`,
          data: DAYS.map((day) => Number(currentYearMap[day] || 0)),
        },
        {
          name: `${lastYear}`,
          data: DAYS.map((day) => Number(lastYearMap[day] || 0)),
        },
      ],
    };
  }, [GoodsReceived, LastYearGoodsReceived]);

  // ============================================================
  // OVERDUE ACCOUNTS
  //
  // Groups purchase orders by supplier and calculates:
  // - Total amount
  // - Earliest due date
  // - Worst overdue value
  // ============================================================
  const overdueAgeingAccounts = kpiOverdueAccountsAging || [];
 const overdueDetailAccounts = kpiOverdueAccountsDetail || [];
   const overdueSummaryAccounts = kpiOverdueAccountsSummary || [];
//  const overdueAgeingAccounts = kpiOverdueAccountsAging || [];
  // Ageing totals
  const currentReceivables = overdueAgeingAccounts.reduce(
    (sum, item) => sum + Number(item.current_0_30 || 0),
    0,
  );

  const overdue31To60 = overdueAgeingAccounts.reduce(
    (sum, item) => sum + Number(item.days_31_60 || 0),
    0,
  );

  const overdue61To90 = overdueAgeingAccounts.reduce(
    (sum, item) => sum + Number(item.days_61_90 || 0),
    0,
  );

  const overdue91To120 = overdueAgeingAccounts.reduce(
    (sum, item) => sum + Number(item.days_91_120 || 0),
    0,
  );

  const overdue120Plus = overdueAgeingAccounts.reduce(
    (sum, item) => sum + Number(item.over_120 || 0),
    0,
  );

  const totalPayables = overdueAgeingAccounts.reduce(
    (sum, item) => sum + Number(item.total_balance || 0),
    0,
  );

  // Data for overdue supplier table
  // const overdueSupplierAccounts = overdue
  //   .slice()
  //   .sort(
  //     (a, b) =>
  //       Number(b.total_balance || 0) -
  //       Number(a.total_balance || 0)
  //   )
  //   .slice(0, 5)
  //   .map((item) => ({
  //     supplier: item.cusname,
  //  cuscode: item.cuscode,
  //     outstanding: Number(item.total_balance || 0),

  //     lastInvoice: item.last_invoice_date,

  //     ageing: {
  //       current: Number(item.current_0_30 || 0),
  //       days31To60: Number(item.days_31_60 || 0),
  //       days61To90: Number(item.days_61_90 || 0),
  //       days91To120: Number(item.days_91_120 || 0),
  //       over120: Number(item.over_120 || 0),
  //     },

  //     lastPayment: item.last_payment_date,

  //     action: item.action_insight,
  //   }));

  // const bestPriceData = BestPricePerSupplier || [];

  // const bestPricePerSupplier = bestPriceData
  //   .map((item) => ({
  //     itemCode: item.item_code,
  //     itemName: item.item_name,
  //     supplierName: item.supplier_name,
  //     bestUnitPrice: Number(item.best_unit_price || 0),
  //     latestUnitPrice: Number(item.latest_unit_price || 0),
  //     priceRank: Number(item.price_rank || 0),
  //     totalSuppliers: Number(item.total_suppliers_for_item || 0),
  //     premiumPercentage: Number(item.premium_over_best_perc || 0),
  //     quantityPurchased: Number(item.total_pieces_purchased || 0),
  //     totalSpend: Number(item.total_spend_exc || 0),
  //     potentialSavings: Number(item.potential_savings_realizable || 0),
  //     priceStatus: item.price_status,
  //     lastPurchasedDate: item.last_purchased_date,
  //     actionInsight: item.action_insight,
  //   }))
  //   .sort((a, b) => b.premiumPercentage - a.premiumPercentage)
  //   .slice(0, 10);
  // ============================================================
  // RETURN ALL CALCULATED VALUES
  // ============================================================
  const SupplierOrderFillRateSummaryData =
    KPISupplierOrderFillRateSummary?.[0] || {};

  const SupplierOrderFillRateSupplierOFRData =
    KPISupplierOrderFillRateSupplierOFR || [];

  const SupplierOrderFillRateOrderDrilldownData =
    KPISupplierOrderFillRateOrderDrilldown || [];

  const SupplierOrderFillRateBranchData = KPISupplierOrderFillRateBranch || [];

  const SupplierReturnsSummaryData = KPISupplierReturnsSummary?.[0] || {};

  const SupplierReturnsBranchData = KPISupplierReturnsBranch || [];

  const SupplierReturnsSKUData = KPISupplierReturnsSKU || [];

  const SupplierReturnsReasonData = KPISupplierReturnsReason || [];

  const SupplierReturnsDrilldownData = KPISupplierReturnsDrilldown || [];

  const SupplierReturnsSupplierData = KPISupplierReturnsSupplier || [];

  // ============================================================
  // CONSOLIDATED LPO REVIEW
  // ============================================================

  const ConsolidatedLPOReviewConsolidatedListData =
    KPIConsolidatedLPOReviewConsolidatedList || [];

  const ConsolidatedLPOReviewSummaryData =
    KPIConsolidatedLPOReviewSummary?.[0] || {};

  const ConsolidatedLPOReviewSupplierData =
    KPIConsolidatedLPOReviewSupplier || [];

  const ConsolidatedLPOReviewBranchData = KPIConsolidatedLPOReviewBranch || [];

  const ConsolidatedLPOReviewDrilldownData =
    KPIConsolidatedLPOReviewDrilldown || [];

  // ============================================================
  // BEST PRICE PER SUPPLIER
  // ============================================================

  const BestPricePerSupplierItemMatrixData =
    KPIBestPricePerSupplierItemMatrix || [];

  const BestPricePerSupplierSupplierScorecardData =
    KPIBestPricePerSupplierSupplierScorecard || [];

  const BestPricePerSupplierBestPriceCatalogData =
    KPIBestPricePerSupplierBestPriceCatalog || [];

  const BestPricePerSupplierProposedHistoricalData =
    KPIBestPricePerSupplierProposedHistorical || [];

  return {
    purchaseSummary,
    leadTimeSummary,
    spendBySupplier,
    branchData,
    priceAlertSummary,
    maverickSpendPercentage,
    maverickSpendSummary,
    actualSpendChart,
    // overdueAgeingAccounts,
    overdueAgeingAccounts,
     overdueSummaryAccounts,
    overdueDetailAccounts,
    monthToDateChart,
    currentReceivables,
    overdue31To60,
    overdue61To90,
    overdue91To120,
    overdue120Plus,
    // bestPricePerSupplier,
    // OverdueAccounts,
    spendByCategory,
    categoryTotals,
    SupplierOrderFillRateSummaryData,
    SupplierOrderFillRateBranchData,
    SupplierOrderFillRateOrderDrilldownData,
    SupplierOrderFillRateSupplierOFRData,
    SupplierReturnsSummaryData,
    SupplierReturnsBranchData,
    SupplierReturnsSKUData,
    SupplierReturnsReasonData,
    SupplierReturnsDrilldownData,
    SupplierReturnsSupplierData,
    ConsolidatedLPOReviewConsolidatedListData,
    ConsolidatedLPOReviewSummaryData,
    ConsolidatedLPOReviewSupplierData,
    ConsolidatedLPOReviewBranchData,
    ConsolidatedLPOReviewDrilldownData,
    BestPricePerSupplierItemMatrixData,
    BestPricePerSupplierSupplierScorecardData,
    BestPricePerSupplierBestPriceCatalogData,
    BestPricePerSupplierProposedHistoricalData,
  };
};

export default usePurchases;
