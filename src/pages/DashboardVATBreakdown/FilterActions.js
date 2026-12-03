import React, { useEffect, useState, useMemo, useRef } from "react";
import { Offcanvas, OffcanvasHeader, OffcanvasBody } from "reactstrap";
import Flatpickr from "react-flatpickr";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { computeDateRangeValues } from "../../slices/dashboardMyBusiness/reducer";
import { resetFilters } from "../../slices/dashboardVATBreakdown/reducer";
import { fetchVATBranches } from "../../slices/dashboardVATBreakdown/thunk";
import {
  getCachedBranchesMap,
  cleanBranchName,
  saveActiveBranch,
} from "../../helpers/branch_helper";
import { DEFAULT_DATE_RANGE, parseApiDate } from "../utils/dateHelper";

const DATE_OPTIONS = [
  "Today",
  "Yesterday",
  "Month To Date",
  "Month To Yesterday",
  "Last Month",
  "Year To Date",
  "Year To Yesterday",
  "Last Year",
  "Last 7 Days",
  "This Week",
  "Last Week",
  "Custom",
];

const FilterActions = ({ onApply, rightColumn, hideRightColumn }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    appliedFilters = {},
    branches: reduxBranches = [],
    loadingBranches = false,
  } = useSelector((state) => state.DashboardVATBreakdown || {});

  // Local draft state so changing selections does not touch Redux or fire APIs
  // until the user explicitly clicks Select or Reset.
  const [draftBranch, setDraftBranch] = useState(appliedFilters.branch ?? null);
  const [draftDateRange, setDraftDateRange] = useState(
    appliedFilters.dateRange || DEFAULT_DATE_RANGE
  );
  const [draftStartDate, setDraftStartDate] = useState(appliedFilters.startDate || "");
  const [draftEndDate, setDraftEndDate] = useState(appliedFilters.endDate || "");
  const [dateError, setDateError] = useState("");

  // Sync draft state with currently applied filters whenever the drawer opens
  useEffect(() => {
    if (rightColumn) {
      setDraftBranch(appliedFilters.branch ?? null);
      setDraftDateRange(appliedFilters.dateRange || DEFAULT_DATE_RANGE);
      setDraftStartDate(appliedFilters.startDate || "");
      setDraftEndDate(appliedFilters.endDate || "");
      setDateError("");
    }
  }, [
    rightColumn,
    appliedFilters.branch,
    appliedFilters.dateRange,
    appliedFilters.startDate,
    appliedFilters.endDate,
  ]);

  // Fetch branches from the active environment API on mount if not yet loaded
  useEffect(() => {
    if (reduxBranches.length === 0) {
      dispatch(fetchVATBranches());
    }
  }, [dispatch, reduxBranches.length]);

  const branchesList = useMemo(() => {
    if (reduxBranches.length > 0) return reduxBranches;
    const cached = getCachedBranchesMap();
    return Object.entries(cached).map(([code, name]) => ({
      branchCode: Number(code),
      branchName: cleanBranchName(name),
    }));
  }, [reduxBranches]);

  const isCustom = draftDateRange === "Custom";

  const handleDateRangeSelect = (e) => {
    const nextRange = e.target.value;
    setDraftDateRange(nextRange);
    setDateError("");
    if (nextRange !== "Custom") {
      const { startDate, endDate } = computeDateRangeValues(
        nextRange,
        draftStartDate,
        draftEndDate
      );
      setDraftStartDate(startDate);
      setDraftEndDate(endDate);
    }
  };

  const handleDateChangeRef = useRef(null);
  handleDateChangeRef.current = (type, selectedDates) => {
    if (!isCustom) return;
    const selected = selectedDates?.[0];
    if (!(selected instanceof Date) || isNaN(selected.getTime())) return;

    const formatted = selected.toLocaleDateString("en-GB");
    setDateError("");
    if (type === "startDate" && formatted !== draftStartDate) {
      setDraftStartDate(formatted);
    }
    if (type === "endDate" && formatted !== draftEndDate) {
      setDraftEndDate(formatted);
    }
  };

  const handleSelect = () => {
    const parsedStart = parseApiDate(draftStartDate);
    const parsedEnd = parseApiDate(draftEndDate);
    if (!parsedStart || !parsedEnd) {
      setDateError("Please select valid start and end dates.");
      return;
    }
    if (parsedStart > parsedEnd) {
      setDateError("Start date cannot be after end date.");
      return;
    }

    setDateError("");
    if (typeof onApply === "function") {
      onApply({
        branch: draftBranch,
        dateRange: draftDateRange,
        startDate: draftStartDate,
        endDate: draftEndDate,
      });
    }
  };

  const handleReset = () => {
    setDateError("");
    dispatch(resetFilters());
    saveActiveBranch("vatbreakdown", null);
    if (typeof hideRightColumn === "function") {
      hideRightColumn();
    }
    navigate("/dashboard-vat-breakdown");
  };

  const startPickerOptions = useMemo(
    () => ({
      dateFormat: "d/m/Y",
      allowInput: isCustom,
      clickOpens: isCustom,
      onChange: [(dates) => handleDateChangeRef.current("startDate", dates)],
    }),
    [isCustom]
  );

  const endPickerOptions = useMemo(
    () => ({
      dateFormat: "d/m/Y",
      allowInput: isCustom,
      clickOpens: isCustom,
      onChange: [(dates) => handleDateChangeRef.current("endDate", dates)],
    }),
    [isCustom]
  );

  const pickerClassName = `form-control ${isCustom ? "" : "bg-light text-primary"}`;

  return (
    <Offcanvas
      isOpen={rightColumn}
      toggle={hideRightColumn}
      direction="end"
      style={{ width: 360 }}
    >
      <OffcanvasHeader toggle={hideRightColumn} className="border-bottom">
        Filter Actions
      </OffcanvasHeader>

      <OffcanvasBody>
        <div className="row mb-3 align-items-center">
          <label htmlFor="vat-filter-branch" className="col-4 col-form-label">
            Branch
          </label>
          <div className="col-8">
            <select
              id="vat-filter-branch"
              className="form-select"
              value={draftBranch ?? ""}
              disabled={loadingBranches && branchesList.length === 0}
              onChange={(e) =>
                setDraftBranch(e.target.value === "" ? null : Number(e.target.value))
              }
            >
              <option value="">
                {loadingBranches && branchesList.length === 0
                  ? "Loading branches..."
                  : "All Branches"}
              </option>
              {branchesList.map((b) => (
                <option key={b.branchCode} value={b.branchCode}>
                  {b.branchName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row mb-3 align-items-center">
          <label htmlFor="vat-filter-daterange" className="col-4 col-form-label">
            Date Range
          </label>
          <div className="col-8">
            <select
              id="vat-filter-daterange"
              className="form-select"
              value={draftDateRange}
              onChange={handleDateRangeSelect}
            >
              {DATE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row mb-3 align-items-center">
          <label htmlFor="vat-filter-start" className="col-4 col-form-label">
            Start Date
          </label>
          <div className="col-8">
            <Flatpickr
              id="vat-filter-start"
              className={pickerClassName}
              options={startPickerOptions}
              readOnly={!isCustom}
              value={draftStartDate}
            />
          </div>
        </div>

        <div className="row mb-3 align-items-center">
          <label htmlFor="vat-filter-end" className="col-4 col-form-label">
            End Date
          </label>
          <div className="col-8">
            <Flatpickr
              id="vat-filter-end"
              className={pickerClassName}
              options={endPickerOptions}
              readOnly={!isCustom}
              value={draftEndDate}
            />
          </div>
        </div>

        {dateError && (
          <div className="alert alert-danger py-2 px-3 fs-12 mb-3" role="alert">
            {dateError}
          </div>
        )}

        <hr className="mb-2 mt-3" />

        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-success" onClick={handleSelect}>
            Select
          </button>
          <button type="button" className="btn btn-warning" onClick={handleReset}>
            Reset
          </button>
          <button type="button" className="btn btn-danger" onClick={hideRightColumn}>
            Close
          </button>
        </div>
      </OffcanvasBody>
    </Offcanvas>
  );
};

export default FilterActions;
