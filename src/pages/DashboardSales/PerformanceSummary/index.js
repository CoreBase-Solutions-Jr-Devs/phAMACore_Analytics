import React, { useEffect, useState } from "react";
import { Container, Row, Col } from "reactstrap";
import { useDispatch, useSelector } from "react-redux";

import BreadCrumb from "../../../Components/Common/BreadCrumb";
import FilterActions from "../../../Components/Common/FilterActions";
import {
  setBranch,
  setDateRange,
  setStartDate,
  setEndDate,
} from "../../../slices/dashboardSales/SalesTarget/reducer";
import { getDateRanges } from "../../../helpers/date_helper";
import Performance from "./Performance";
import useSalesAnalytics from "../../../Components/Hooks/useSalesAnalytics";
import { getSalesTarget } from "../../../slices/dashboardSales/SalesTarget/thunk";
import { clearSalesTargetData } from "../../../slices/dashboardSales/SalesTarget/reducer";
import BranchTarget from "./BranchTarget";

const PerformanceSummary = () => {
  const dispatch = useDispatch();
  const [rightColumn, setRightColumn] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const toggleRightColumn = () => setRightColumn((prev) => !prev);
  const [selectedBranchName, setSelectedBranchName] = useState("All Branches");
  const {
    salesTargetSummary = [],
    salesTargetBranch = [],
    salesTargetMONTHLY_PIVOT = [],
    filters,
    loading,
    error,
  } = useSelector((state) => state.salesTarget);

  const {
    totalActiveMembers,
    newMembersOnboarded,
    returningMembers,
    newMemberTransactions,
    newMemberSales,
    newMemberABV,
    repeatMemberTransactions,
    repeatMemberSales,
    repeatMemberABV,
    totalStoreTransactions,
    totalStoreSales,
    overallAverageBasketValue,
    memberTransactionShare,
    memberActionInsight,
    newCohortMemberCount,
    newCohortTransactions,
    newCohortSalesExcl,
    newCohortSalesIncl,
    newCohortABV,
    newCohortSalesContribution,
    repeatCohortMemberCount,
    repeatCohortTransactions,
    repeatCohortSalesExcl,
    repeatCohortSalesIncl,
    repeatCohortABV,
    repeatCohortSalesContribution,
    nonMemberCount,
    nonMemberTransactions,
    nonMemberSalesExcl,
    nonMemberSalesIncl,
    nonMemberABV,
    nonMemberSalesContribution,
    performanceSummary,
    performanceSummaryMONTHLY,
    // netSales,
    // targetSales,
    // achievementPct,
    // grossProfit,
    // grossMarginPct,
    // averageBasketValue,
    // transactionCount,
    // totalBranches,
    // targetVariance,
    // targetActionInsight,
  } = useSalesAnalytics(
    [], // sales
      [], // kpiOverdueAccountsSummary,
     [], // kpiOverdueAccountsDetail,
  [], // kpiOverdueAccountsAging,
    [], // salesType
    [], // salesBranch
    [], // salesBranch_Type
    [], // salesChannel
    [], // salesComparativeYTD
    [], // salesComparativeMTD
    [], // salesMonthly
    [], // salesDaily
    [], // salesPeriodicBreakdown  <-- MISSING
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
    [], // octoberSalesTarget
    [], // salesTarget
    salesTargetSummary,
    salesTargetBranch,
    salesTargetMONTHLY_PIVOT,
    filters,
  );

  useEffect(() => {
    const dateRanges = getDateRanges();
    const params = {
      clientid: 1,
      startDate: filters.startDate,
      endDate: filters.endDate,

      PivotMetric: "ALL",
    };

    dispatch(
      getSalesTarget({
        ...params,
        branchcode: filters.branch,
        groupBy: "SUMMARY",
      }),
    );

    dispatch(
      getSalesTarget({
        ...params,
        branchcode: filters.branch,
        groupBy: "BRANCH",
      }),
    );
    dispatch(
      getSalesTarget({
        ...params,

        groupBy: "MONTHLY",
        startDate: dateRanges.currentYearStart,
        endDate: dateRanges.today,
      }),
    );
  }, [dispatch]);

  useEffect(() => {
    return () => {
      dispatch(clearSalesTargetData());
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
    const dateRanges = getDateRanges();
    const params = {
      clientid: 1,
      startDate: filters.startDate,
      endDate: filters.endDate,

      PivotMetric: "ALL",
    };

    dispatch(
      getSalesTarget({
        ...params,
        branchcode: filters.branch,
        groupBy: "SUMMARY",
      }),
    );

    dispatch(
      getSalesTarget({
        ...params,
        branchcode: filters.branch,
        groupBy: "BRANCH",
      }),
    );
    dispatch(
      getSalesTarget({
        ...params,
        groupBy: "MONTHLY",
        startDate: dateRanges.currentYearStart,
        endDate: dateRanges.today,
      }),
    );
  };

  document.title = "Performance Summary| phAMACore Analytics";
  return (
    <div className="page-content">
      <Container fluid>
        <BreadCrumb
          title="Performance Summary"
          pageTitle="Sales"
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
            <Performance
              performanceSummary={performanceSummary}
              selectedBranchName={selectedBranchName}
              loading={loading.salesTarget}
              error={error.salesTarget}
              rightClickBtn={toggleRightColumn}
            />
          </Col>
        </Row>
        <Row>
          <Col xl={12}>
            <BranchTarget data={performanceSummaryMONTHLY} />
            loading={loading.salesTarget}
            error={error.salesTarget}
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

export default PerformanceSummary;
