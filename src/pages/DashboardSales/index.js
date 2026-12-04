import React, { useEffect, useState } from "react";
import { Col, Container, Row } from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import Widget from "./Widget";
import BreadCrumb from "../../Components/Common/BreadCrumb";
import BranchPerformance from "./BranchPerfomance";
import TopProducts from "./TopProducts";
import BottomProducts from "./BottomProducts";
import SalesRevenueAnalysis from "./SalesmanRevenue";
// import ReceivablesAgeing from "../DashboardSales/ReceivableAgeing/index";
import TopCustomers from "./TopCustomers";
import YearToDateSales from "./YearToDateSales";
import MonthToDateSales from "./MonthToDateSales";
import FilterActions from "../../Components/Common/FilterActions";
import {
  setBranch,
  setDateRange,
  setStartDate,
  setEndDate,
} from "../../slices/dashboardSales/reducer";
import {
  getSalesTransactions,
  getKPISalesTransactions,
  // getKPIOverdueAccounts,
} from "../../slices/dashboardSales/thunk";
import { getPeriod } from "../../helpers/date_helper";
import { clearSalesData } from "../../slices/dashboardSales/reducer";
import useSalesAnalytics from "../../Components/Hooks/useSalesAnalytics";

const DashboardSales = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { branchId } = useParams();

  const [rightColumn, setRightColumn] = useState(false);
  const [isSticky, setIsSticky] = useState(false);

  const toggleRightColumn = () => setRightColumn((prev) => !prev);

  const [selectedBranchName, setSelectedBranchName] = useState("All Branches");

  const {
    sales = [],

    kpiSales = [],
    kpiOverdueAccounts = [],
    overdueSummary = [],
    overdueCustomers = [],
    overdueCategories = [],

    salesType = [],
    salesBranch = [],
    salesBranch_Type = [],

    salesComparativeMTD = [],
    salesComparativeYTD = [],

    filters,
    error,
    loading,
  } = useSelector((state) => state.sales);

  const {
    formatAmount,
    totalRevenue,
    revenueChange,
    lastYearRevenue,
    cashSales,
    salesInvoices,
    cashInvoicesPercentage,
    salesInvoicesPercentage,
    cashSalesPercentage,
    creditNotesPercentage,
    cashInvoices,
    ordersReceived,
    branchData,
    branchChartSeries,
    branchCategories,
    currentReceivables,
    overdue31To60,
    overdue61To90,
    overdue91To120,
    overdue120Plus,
    topDebtors,
    creditNotes,
    overdueDebtorsCount,
    bottomProducts,
    salesmanData,
    customerData,
    topProducts,
    monthlyChart,
    monthToDateChart,
  } = useSalesAnalytics(
    sales, 
        [], // kpiOverdueAccountsSummary,
     [], // kpiOverdueAccountsDetail,
  [], // kpiOverdueAccountsAging,
    salesType,
    salesBranch,
    salesBranch_Type, 
    [], // salesChannel
    salesComparativeYTD, 
    salesComparativeMTD, 
    [], // salesMonthly
    [], // salesDaily
    [], // salesPeriodicBreakdown
    [], // salesSubgroup
    [], // monthlySales
    [], // monthToDateSales
    [], // lastYearMonthToDateSales
    [], // lastYearMonthlySales
    [], // marginAnalysisBand
    [], // marginAnalysisDrilldown
    [], // marginAnalysisSku
    [], // customerMemberAnalysisSummary
    [], // customerMemberAnalysisBranch
    [], // customerMemberAnalysisCohort
    [], // julySalesTarget
    [], // augustSalesTarget
    [], // septemberSalesTarget
    [], //  octoberSalesTarget
    [], // salesTarget
    [], // salesTargetSummary
    [], // salesTargetBranch
    [], // salesTargetMONTHLY_PIVOT
    filters, 
  );

  useEffect(() => {
    dispatch(
      getSalesTransactions({
        clientid: 1,
        startDate: filters.startDate,
        endDate: filters.endDate,
        branchcode: filters.branch,
      }),
    );

    const params = {
      clientid: 1,
      startDate: filters.startDate,
      endDate: filters.endDate,
      branchcode: filters.branch,
    };

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "TYPE",
      }),
    );

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "BRANCH",
      }),
    );

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "BRANCH_TYPE",
      }),
    );

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "COMPARATIVE_MTD",
      }),
    );

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "COMPARATIVE_YTD",
      }),
    );

    // dispatch(
    //   getKPIOverdueAccounts({
    //     clientid: 1,
    //     mode: "AGING",
    //     accountType: "CUSTOMER",
    //     branchcode: filters.branch,
    //     dateFrom: filters.startDate,
    //     dateTo: filters.endDate,
    //     periodFrom: getPeriod(filters.startDate),
    //     periodTo: getPeriod(filters.endDate),
    //     includeZeroBal: false,
    //   }),
    // );
  }, [dispatch]);

  useEffect(() => {
    return () => {
      dispatch(clearSalesData());
    };
  }, [dispatch]);

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleApplyFilters = () => {
    dispatch(
      getSalesTransactions({
        clientid: 1,
        startDate: filters.startDate,
        endDate: filters.endDate,
        branchcode: filters.branch,
      }),
    );

    const params = {
      clientid: 1,
      startDate: filters.startDate,
      endDate: filters.endDate,
      branchcode: filters.branch,
    };

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "TYPE",
      }),
    );

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "BRANCH",
      }),
    );

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "BRANCH_TYPE",
      }),
    );

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "COMPARATIVE_MTD",
      }),
    );

    dispatch(
      getKPISalesTransactions({
        ...params,
        groupBy: "COMPARATIVE_YTD",
      }),
    );

    // dispatch(
    //   getKPIOverdueAccounts({
    //     clientid: 1,
    //     mode: "AGING",
    //     accountType: "CUSTOMER",
    //     branchcode: filters.branch,
    //     dateFrom: filters.startDate,
    //     dateTo: filters.endDate,
    //     periodFrom: getPeriod(filters.startDate),
    //     periodTo: getPeriod(filters.endDate),
    //     includeZeroBal: "false",
    //   }),
    // );
  };

  document.title = "Sales Dashboard | phAMACore Analytics";

  return (
    <div className="page-content">
      <Container fluid>
        <BreadCrumb
          title="Sales"
          pageTitle="Dashboard"
          subtitle={selectedBranchName}
        />
        <div
          className={`d-flex justify-content-end flex-wrap gap-4 p-1 mb-0 ${
            isSticky ? "bg-white border-top border-bottom shadow-sm" : ""
          }`}
          style={{
            position: "sticky",
            top: "70px",
            zIndex: 100,
            width: "100%",
            marginTop: "-15px",
            // backgroundColor: "#",
          }}
        >
          <div className="d-flex align-items-center flex-wrap gap-2">
            <div className="d-flex align-items-center gap-1">
              <span>Filtered From:</span>
              <strong>{filters?.startDate || ""}</strong> to{" "}
              <strong>{filters?.endDate || ""}</strong>
            </div>

            <div
              style={{
                borderLeft: "2px solid #ced4da",
                height: "12px",
                margin: "0 4px",
              }}
            />

            <div className="d-flex align-items-center gap-1">
              <span>Selected Branch:</span>
              <strong>{selectedBranchName}</strong>
            </div>
            <div
              style={{
                borderLeft: "2px solid #ced4da",
                height: "12px",
                margin: "0 4px",
              }}
            />
            <div className="d-flex align-items-center gap-1 no-print">
              <button
                type="button"
                className="btn btn-caramel d-flex align-items-center gap-2 layout-rightside-btn"
                onClick={toggleRightColumn}
              >
                <i className="ri-filter-fill"></i>
                Filter
              </button>
            </div>
          </div>
        </div>
        <Row>
          <Col xl={12}>
            <Widget
              kpisales={kpiSales}
              totalRevenue={totalRevenue}
              cashSales={cashSales}
              salesInvoices={salesInvoices}
              ordersReceived={ordersReceived}
              formatAmount={formatAmount}
              cashInvoicesPercentage={cashInvoicesPercentage}
              salesInvoicesPercentage={salesInvoicesPercentage}
              cashSalesPercentage={cashSalesPercentage}
              overdueDebtorsCount={overdueDebtorsCount}
              creditNotesPercentage={creditNotesPercentage}
              creditNotes={creditNotes}
              // revenueChange={revenueChange}
              cashInvoices={cashInvoices}
              // branchMap={branchMap}
              selectedBranchName={selectedBranchName}
              rightClickBtn={toggleRightColumn}
              loading={{
                kpiSalesTransactions: loading.kpiSalesTransactions,
                kpiOverdueAccounts: loading.kpiOverdueAccounts,
              }}
error={
  typeof error?.kpiSalesTransactions === "string"
    ? error.kpiSalesTransactions
    : typeof error?.kpiOverdueAccounts === "string"
      ? error.kpiOverdueAccounts
      : null
}            />
          </Col>
        </Row>

        <Row>
          <Col xl={12}>
            <BranchPerformance
              branchData={branchData}
              chartSeries={branchChartSeries}
              categories={branchCategories}
              totalRevenue={totalRevenue}
              formatAmount={formatAmount}
              loading={loading.kpiSalesTransactions}
              error={error.kpiSalesTransactions}
            />
          </Col>
        </Row>

        <Row>
          <Col xl={12}>
            <SalesRevenueAnalysis
              sales={sales}
              customerData={customerData}
              salesmanData={salesmanData}
              formatAmount={formatAmount}
              error={error.salesTransactions}
              loading={loading.salesTransactions}
            />
          </Col>
        </Row>

        <Row>
          <Col xl={6}>
            <MonthToDateSales
              series={monthToDateChart.series}
              categories={monthToDateChart.categories}
              salesVariance={monthToDateChart.salesVariance}
              salesGrowth={monthToDateChart.salesGrowth}
              grossProfit={monthToDateChart.grossProfit}
              CostOfGoods={monthToDateChart.CostOfGoods}
              formatAmount={formatAmount}
              error={error.kpiSalesTransactions}
              loading={loading.kpiSalesTransactions}
            />
          </Col>
          <Col xl={6}>
            <YearToDateSales
              series={monthlyChart.series}
              categories={monthlyChart.categories}
              salesVariance={monthlyChart.salesVariance}
              salesGrowth={monthlyChart.salesGrowth}
              grossProfit={monthlyChart.grossProfit}
              CostOfGoods={monthlyChart.CostOfGoods}
              formatAmount={formatAmount}
              error={error.kpiSalesTransactions}
              loading={loading.kpiSalesTransactions}
            />
          </Col>

          <FilterActions
            branch={filters.branch}
            dateRange={filters.dateRange}
            startDate={filters.startDate}
            endDate={filters.endDate}
            onBranchChange={(value) =>
              dispatch(setBranch(value === "" ? null : Number(value)))
            }
            onBranchNameChange={setSelectedBranchName}
            onDateRangeChange={(value) => dispatch(setDateRange(value))}
            onStartDateChange={(value) => dispatch(setStartDate(value))}
            onEndDateChange={(value) => dispatch(setEndDate(value))}
            onApply={handleApplyFilters}
            rightColumn={rightColumn}
            hideRightColumn={toggleRightColumn}
          />
        </Row>
      </Container>
    </div>
  );
};

export default DashboardSales;
