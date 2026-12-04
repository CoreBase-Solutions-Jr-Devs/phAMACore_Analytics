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
} from "../../../slices/dashboardSales/SalesBreakdown/reducer";
// import Customer from "./Customer";
import Breakdown from "./Breakdown";
import Performance from "./Performance";
import useSalesAnalytics from "../../../Components/Hooks/useSalesAnalytics";
import { getKPISalesTransactions } from "../../../slices/dashboardSales/thunk";
import { clearSalesBreakdownData } from "../../../slices/dashboardSales/SalesBreakdown/reducer";
// import { groupBy } from "lodash";

const SalesBreakdown = () => {
  const dispatch = useDispatch();

  const [rightColumn, setRightColumn] = useState(false);
  const [isSticky, setIsSticky] = useState(false);

  const toggleRightColumn = () => setRightColumn((prev) => !prev);
  const [selectedBranchName, setSelectedBranchName] = useState("All Branches");
  const {
    salesChannel = [],
    filters,
    loading,
    error,
  } = useSelector((state) => state.salesBreakdown);
  const { salesBranch = [] } = useSelector((state) => state.sales);

  const { CASH, INSURANCE, OTHER_ACCOUNT, RETURN, TOTAL } = useSalesAnalytics(
    [], // sales
       [], // kpiOverdueAccountsSummary,
     [], // kpiOverdueAccountsDetail,
  [], // kpiOverdueAccountsAging,
    [], // salesType
    salesBranch,
    [], // salesBranch_Type
    salesChannel, 
    [], // salesComparativeYTD
    [], // salesComparativeMTD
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
    [], // octoberSalesTarget
    [], // salesTarget
    [], // salesTargetSummary
    [], // salesTargetBranch
    [], // salesTargetMONTHLY_PIVOT
    filters, 
  );

  useEffect(() => {
    const params = {
      clientid: 1,
      startDate: filters.startDate,
      endDate: filters.endDate,
      branchcode: filters.branch,
      groupBy: "CHANNEL",
    };

    console.log(
      "%c[SalesBreakdown] Initial API request",
      "color: blue; font-weight: bold;",
      params,
    );

    console.trace("[SalesBreakdown] Dispatch call stack");

    dispatch(getKPISalesTransactions(params));
  }, [dispatch]);

  useEffect(() => {
    return () => {
      console.log("[SalesBreakdown] Unmounting — clearSalesData dispatched");
      dispatch(clearSalesBreakdownData());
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
      getKPISalesTransactions({
        clientid: 1,
        startDate: filters.startDate,
        endDate: filters.endDate,
        branchcode: filters.branch,
        groupBy: "CHANNEL",
        // IncludeCollections: 1,
      }),
    );
  };

  document.title = "Sales Breakdown| phAMACore Analytics";

  return (
    <div className="page-content">
      <Container fluid>
        <BreadCrumb
          title="Sales Breakdown"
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
            <Performance
              CASH={CASH}
              INSURANCE={INSURANCE}
              OTHER_ACCOUNT={OTHER_ACCOUNT}
              RETURN={RETURN}
              TOTAL={TOTAL}
              // performanceSummary={performanceSummary}
              selectedBranchName={selectedBranchName}
              loading={loading.kpiSalesTransactions}
              error={error.kpiSalesTransactions}
              rightClickBtn={toggleRightColumn}
            />
          </Col>
        </Row>
        <Row>
          <Col xl={12}>
            <Breakdown
              CASH={CASH}
              INSURANCE={INSURANCE}
              OTHER_ACCOUNT={OTHER_ACCOUNT}
              RETURN={RETURN}
              TOTAL={TOTAL}
              loading={loading.kpiSalesTransactions}
              error={error.kpiSalesTransactions}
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

export default SalesBreakdown;
