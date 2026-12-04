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
} from "../../../slices/dashboardSales/SalesAgeing/reducer";
import ReceivablesAgeingCards from "./ReceivablesAgeingCards";
import ReceivablesAgeingTable from "./ReceivablesAgeingTable";
import useSalesAnalytics from "../../../Components/Hooks/useSalesAnalytics";
import { getKPIOverdueAccounts } from "../../../slices/dashboardSales/SalesAgeing/thunk";
import { clearOverdueAccountsData } from "../../../slices/dashboardSales/SalesAgeing/reducer";
import { getPeriod } from "../../../helpers/date_helper";

const ReceivablesAgeing = () => {
  const dispatch = useDispatch();

  const [rightColumn, setRightColumn] = useState(false);
  const [isSticky, setIsSticky] = useState(false);

  const toggleRightColumn = () => setRightColumn((prev) => !prev);
  const [selectedBranchName, setSelectedBranchName] = useState("All Branches");
  const {
    //  kpiOverdueAccounts = [], 
    kpiOverdueAccountsSummary = [],
  kpiOverdueAccountsDetail = [],
  kpiOverdueAccountsAging = [],
    filters,
    loading,
    error,
  } = useSelector((state) => state.overdueAccounts);

  const {
    overdueAgeingAccounts,
     overdueSummaryAccounts,
    overdueDetailAccounts,
 currentReceivables,
  overdue31To60,
  overdue61To90,
  overdue91To120,
  overdue120Plus,
  overdueDebtorsCount,
  topDebtors,
  } = useSalesAnalytics(
    [], // sales
         kpiOverdueAccountsSummary,
  kpiOverdueAccountsDetail,
  kpiOverdueAccountsAging,
    [], // salesType
    [], // salesBranch
    [], // salesBranch_Type
    [], // salesChannel
    [], // salesComparativeYTD
    [], // salesComparativeMTD
    [], // salesMonthly
    [], // salesDaily
    [], // salesPeriodicBreakdown,
    [], // salesSubgroup - MISSING ARGUMENT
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
          //  mode: "AGING",
           accountType: "CUSTOMER",
  branchcode: filters.branch,
           dateFrom: filters.startDate,
           dateTo: filters.endDate,
           periodFrom: getPeriod(filters.startDate),
           periodTo: getPeriod(filters.endDate),
           includeZeroBal: false,
  };

    dispatch(
    getKPIOverdueAccounts({
      ...params,
      mode: "AGING",
    }),
  );

  dispatch(
    getKPIOverdueAccounts({
      ...params,
      mode: "SUMMARY",
    }),
  );

  dispatch(
    getKPIOverdueAccounts({
      ...params,
      mode: "DETAIL",
    }),
  );
   }, [dispatch]);

  useEffect(() => {
    return () => {
      dispatch(clearOverdueAccountsData());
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
    // dispatch(
    //      getKPIOverdueAccounts({
    //        clientid: 1,
    //        mode: "AGING",
    //        accountType: "CUSTOMER",
    //        branchcode: filters.branch,
    //        dateFrom: filters.startDate,
    //        dateTo: filters.endDate,
    //        periodFrom: getPeriod(filters.startDate),
    //        periodTo: getPeriod(filters.endDate),
    //        includeZeroBal: false,
    //      }),
    //    );
       const params = {
          clientid: 1,
          //  mode: "AGING",
           accountType: "CUSTOMER",
  branchcode: filters.branch,
           dateFrom: filters.startDate,
           dateTo: filters.endDate,
           periodFrom: getPeriod(filters.startDate),
           periodTo: getPeriod(filters.endDate),
           includeZeroBal: false,
  };

    dispatch(
    getKPIOverdueAccounts({
      ...params,
      mode: "AGING",
    }),
  );

  dispatch(
    getKPIOverdueAccounts({
      ...params,
      mode: "SUMMARY",
    }),
  );

  dispatch(
    getKPIOverdueAccounts({
      ...params,
      mode: "DETAIL",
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
           <ReceivablesAgeingCards

                 currentReceivables={currentReceivables}
      overdue31To60={overdue31To60}
      overdue61To90={overdue61To90}
      overdue91To120={overdue91To120}
      overdue120Plus={overdue120Plus}
      loading={loading.kpiOverdueAccounts}
      error={
        typeof error?.kpiOverdueAccounts === "string"
          ? error.kpiOverdueAccounts
          : null
      }
    />

          </Col>
        </Row>
        <Row>
          <Col xl={12}>
            <ReceivablesAgeingTable
                  ageing={overdueAgeingAccounts}
                  summary={overdueSummaryAccounts}
                  detail={overdueDetailAccounts}
                  loading={loading.kpiOverdueAccounts}
                  error={error.kpiOverdueAccounts}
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

export default ReceivablesAgeing;