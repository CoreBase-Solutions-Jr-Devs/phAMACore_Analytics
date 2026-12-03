import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Container, Row, Col } from "reactstrap";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import BreadCrumb from "../../Components/Common/BreadCrumb";
import VATBreakdown from "./VATBreakdown";
import Section from "./Section";
import FilterActions from "./FilterActions";
import { applyFilters } from "../../slices/dashboardVATBreakdown/reducer";
import { fetchVATBreakdownData } from "../../slices/dashboardVATBreakdown/thunk";
import {
  saveActiveBranch,
  resolveBranchName,
} from "../../helpers/branch_helper";

export default function DashboardVATBreakdown() {
  document.title = "VAT Breakdown | phAMACore Analytics";

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { branchId } = useParams();

  const branchCode =
    branchId && !Number.isNaN(Number(branchId)) ? Number(branchId) : null;
  const isBranchView = branchCode != null;

  const [rightColumn, setRightColumn] = useState(false);

  const toggleRightColumn = useCallback(() => {
    setRightColumn((prev) => !prev);
  }, []);

  const { appliedFilters = {}, branches = [] } = useSelector(
    (state) => state.DashboardVATBreakdown || {}
  );

  const prevBranchCodeRef = useRef(branchCode);

  // Sync URL branchId into Redux state on direct branch-route load or browser back/forward navigation
  useEffect(() => {
    const prevBranchCode = prevBranchCodeRef.current;
    prevBranchCodeRef.current = branchCode;

    if (branchCode != null && appliedFilters.branch !== branchCode) {
      dispatch(applyFilters({ branch: branchCode }));
      saveActiveBranch("vatbreakdown", branchCode);
    } else if (
      branchCode == null &&
      prevBranchCode != null &&
      appliedFilters.branch != null
    ) {
      dispatch(applyFilters({ branch: null }));
      saveActiveBranch("vatbreakdown", null);
    }
  }, [dispatch, branchCode, appliedFilters.branch]);

  // Fetch VAT Breakdown data from the active environment API whenever Branch or Date filters change
  useEffect(() => {
    const { startDate, endDate, branch = null } = appliedFilters;
    if (!startDate || !endDate) return undefined;

    const promise = dispatch(
      fetchVATBreakdownData({
        StartDate: startDate,
        EndDate: endDate,
        branchcode: branch,
      })
    );

    return () => {
      if (promise && typeof promise.abort === "function") {
        promise.abort();
      }
    };
  }, [
    dispatch,
    appliedFilters.startDate,
    appliedFilters.endDate,
    appliedFilters.branch,
  ]);

  const handleApplyFilters = useCallback(
    (draftFilters) => {
      const nextBranch =
        draftFilters && "branch" in draftFilters
          ? draftFilters.branch
          : appliedFilters.branch;

      dispatch(applyFilters(draftFilters));
      setRightColumn(false);

      if (nextBranch != null) {
        saveActiveBranch("vatbreakdown", nextBranch);
        navigate(`/dashboard-vat-breakdown/branch/${nextBranch}`);
      } else {
        saveActiveBranch("vatbreakdown", null);
        navigate("/dashboard-vat-breakdown");
      }
    },
    [dispatch, navigate, appliedFilters.branch]
  );

  const branchDisplayName = useMemo(() => {
    if (!isBranchView) return undefined;
    return resolveBranchName(branchCode, branches) || `Branch ${branchCode}`;
  }, [isBranchView, branchCode, branches]);

  return (
    <div className="page-content">
      <Container fluid>
        <BreadCrumb
          title="VAT Breakdown"
          pageTitle="Dashboards"
          subtitle={branchDisplayName}
        />

        <Section rightClickBtn={toggleRightColumn} />

        <Row className="mb-3">
          <Col>
            <VATBreakdown stateSlice="DashboardVATBreakdown" />
          </Col>
        </Row>

        <FilterActions
          onApply={handleApplyFilters}
          rightColumn={rightColumn}
          hideRightColumn={toggleRightColumn}
        />
      </Container>
    </div>
  );
}
