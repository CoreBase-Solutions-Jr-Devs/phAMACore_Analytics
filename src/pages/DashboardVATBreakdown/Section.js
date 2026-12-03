import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { resolveBranchName } from "../../helpers/branch_helper";
import DashboardSectionHeader from "../../Components/Common/DashboardSectionHeader";

const Section = ({
  rightClickBtn,
  pageLabel = "VAT Breakdown",
  showMetricsHeader = false,
}) => {
  const { appliedFilters = {}, branches = [] } = useSelector(
    (state) => state.DashboardVATBreakdown || {}
  );

  const { branch, startDate, endDate } = appliedFilters;

  const isBranchView = Boolean(branch && branch !== "All Branches");
  const branchDisplayName = useMemo(() => {
    if (!isBranchView) return "All Branches";
    return resolveBranchName(branch, branches) || `Branch ${branch}`;
  }, [branch, branches, isBranchView]);

  return (
    <DashboardSectionHeader
      title="VAT BREAKDOWN"
      pageLabel={pageLabel}
      isBranchView={isBranchView}
      branchDisplayName={branchDisplayName}
      startDate={startDate}
      endDate={endDate}
      onFilterClick={rightClickBtn}
      showMetricsHeader={showMetricsHeader}
    />
  );
};

export default Section;
