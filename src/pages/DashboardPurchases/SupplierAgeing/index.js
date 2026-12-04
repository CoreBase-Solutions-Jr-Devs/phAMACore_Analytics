import React, { useEffect, useState } from "react";
import { Col, Container, Row } from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AgeingCards from "../SupplierAgeing/AgeingCards";
import SupplierAgeingTable from "../SupplierAgeing/SupplierAgeingTable";
import BreadCrumb from "../../../Components/Common/BreadCrumb";
import { getKPIOverdueAccounts } from "../../../slices/dashboardSales/SalesAgeing/thunk";
import FilterActions from "../../../Components/Common/FilterActions";
import {
  setBranch,
  setDateRange,
  setStartDate,
  setEndDate,
} from "../../../slices/dashboardPurchase/SupplierAgeing/reducer";
import { clearSupplierAgeingData } from "../../../slices/dashboardPurchase/SupplierAgeing/reducer";
import usePurchases from "../../../Components/Hooks/usePurchases";
import { getPeriod } from "../../../helpers/date_helper";
const SupplierAgeing = () => {
  document.title = "Purchases Dashboard | phAMACore Analytics";

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [rightColumn, setRightColumn] = useState(false);
  const [isSticky, setIsSticky] = useState(false);

  const toggleRightColumn = () => {
    setRightColumn(!rightColumn);
  };

  const [selectedBranchName, setSelectedBranchName] = useState("All Branches");

  const {
      kpiOverdueAccountsSummary = [],
  kpiOverdueAccountsDetail = [],
  kpiOverdueAccountsAging = [],
    loading,
    error,
    filters,
  } = useSelector((state) => state.supplierAgeing);

  const {
    currentReceivables,
    overdue31To60,
    overdue61To90,
    overdue91To120,
    overdue120Plus,
  overdueAgeingAccounts,
     overdueSummaryAccounts,
    overdueDetailAccounts,
  } = usePurchases(
    [], // KPIPurchases
    [], // KPISummary
    [], // KPICategory
    [], // KPISupplier
    [], // KPIBranch
    [], // KPIType

    [], // KPIMaverickSpend
    [], // KPIMaverickSpendSummary
    [], // KPIMaverickSpendSupplier
    [], // KPIMaverickSpendBranch
    [], // KPIMaverickSpendOffPOInvoices
    [], // KPIMaverickSpendPOPriceVariance

    [], // KPIPriceAlerts
    [], // KPIPriceAlertsSummary
    [], // KPIPriceAlertsItems
    [], // KPIPriceAlertsHistory

    [], // KPILeadTime
    [], // KPILeadTimeSummary
    [], // KPILeadTimeSupplier
    [], // KPILeadTimePODetails
    [], // KPILeadTimeMonth
    [], // KPILeadTimeBranch

    [], // GoodsReceived
    [], // LastYearGoodsReceived

    [], // ActualSpend

    [], // LastYearActualSpend

     kpiOverdueAccountsSummary,
  kpiOverdueAccountsDetail,
  kpiOverdueAccountsAging,
  
    filters,
  );

  useEffect(() => {
    // dispatch(
    //   getKPIOverdueAccounts({
    //     clientid: 1,
    //     mode: "AGING",
    //     accountType: "SUPPLIER",
    //     branchcode: filters.branch,
    //     dateFrom: filters.startDate,
    //     dateTo: filters.endDate,
    //     periodFrom: getPeriod(filters.startDate),
    //     periodTo: getPeriod(filters.endDate),
    //     includeZeroBal: false,
    //   }),
    // );
                 const params = {
              clientid: 1,
              //  mode: "AGING",
               accountType: "SUPPLIER",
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
      dispatch(clearSupplierAgeingData());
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
                  const params = {
              clientid: 1,
              //  mode: "AGING",
               accountType: "SUPPLIER",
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

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb
            title="Supplier Ageing"
            pageTitle="Purchases"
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
              <AgeingCards
                rightClickBtn={toggleRightColumn}
                selectedBranchName={selectedBranchName}
                // formatAmount={formatAmount}
                overdueSupplierAccounts={overdueAgeingAccounts}
                currentReceivables={currentReceivables}
                overdue31To60={overdue31To60}
                overdue61To90={overdue61To90}
                overdue91To120={overdue91To120}
                overdue120Plus={overdue120Plus}
                error={error.kpiOverdueAccounts}
                loading={loading.kpiOverdueAccounts}
              />
            </Col>
          </Row>
          <Row>
            <Col>
              <SupplierAgeingTable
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
    </React.Fragment>
  );
};

export default SupplierAgeing;
