import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import ReactApexChart from "react-apexcharts";
import { Card, CardBody, CardHeader, Nav, NavItem, NavLink, Spinner } from "reactstrap";
import getChartColorsArray from "../../Components/Common/ChartsDynamicColor";
import CardExportButtons from "../../Components/Common/CardExportButtons";
import FloatingTooltip from "../../Components/Common/FloatingTooltip";
import useTableCellTooltip from "../DashboardMyBusiness/useTableCellTooltip";
import TrendCardBody, { exportStamp, money } from "../DashboardMyBusiness/TrendCardBody";
import { exportToExcel } from "../../helpers/export_helper";
import { cleanBranchName } from "../../helpers/branch_helper";
import { getClientId } from "../../helpers/api_helper";
import { getOutputVATAnalysis } from "../../helpers/fakebackend_helper";
import { formatAmount, formatCompact, formatCurrency } from "../utils/formatHelper";
import { toList, pick, num } from "../utils/apiRow";
import { getErrorMessage } from "../utils/errorHelper";

const formatDate = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleDateString("en-GB");
};

const VATBreakdown = () => {
  const [activeTab, setActiveTab] = useState("monthly");
  const [drilldownRows, setDrilldownRows] = useState([]);
  const [loadingDrilldown, setLoadingDrilldown] = useState(false);
  const [errorDrilldown, setErrorDrilldown] = useState(null);
  const { hoverInfo, getCellTooltipHandlers, clearTooltip } = useTableCellTooltip();

  const {
    vatBreakdown = { summary: [], monthly: [], byTaxCode: [], byBranch: [] },
    vatErrors = {},
    loadingVATBreakdown,
    errorVATBreakdown,
    appliedFilters = {},
  } = useSelector(
    (state) => state.DashboardVATBreakdown || {}
  );

  const summaryError = errorVATBreakdown || vatErrors.summary || null;
  const monthlyError = errorVATBreakdown || vatErrors.monthly || null;
  const taxCodeError = errorVATBreakdown || vatErrors.byTaxCode || null;
  const branchError = errorVATBreakdown || vatErrors.byBranch || null;

  // Load document-level drill-down on demand when the user selects the Documents tab
  useEffect(() => {
    if (activeTab !== "drilldown") return;
    if (!appliedFilters.startDate || !appliedFilters.endDate) return;
    let mounted = true;
    const loadDrilldown = async () => {
      setLoadingDrilldown(true);
      setErrorDrilldown(null);
      try {
        const params = {
          clientid: getClientId(),
          StartDate: appliedFilters.startDate,
          EndDate: appliedFilters.endDate,
          GroupBy: "DRILLDOWN",
          TopN: 100,
        };
        if (
          appliedFilters.branch != null &&
          appliedFilters.branch !== "" &&
          appliedFilters.branch !== "All Branches"
        ) {
          params.branchcode = Number(appliedFilters.branch);
        }
        const rows = toList(await getOutputVATAnalysis(params));
        if (mounted) setDrilldownRows(rows);
      } catch (err) {
        if (mounted) setErrorDrilldown(getErrorMessage(err, "Failed to load VAT documents"));
      } finally {
        if (mounted) setLoadingDrilldown(false);
      }
    };
    loadDrilldown();
    return () => {
      mounted = false;
    };
  }, [activeTab, appliedFilters.startDate, appliedFilters.endDate, appliedFilters.branch]);

  const summary = useMemo(() => {
    const row = Array.isArray(vatBreakdown?.summary) ? vatBreakdown.summary[0] : null;
    if (!row) {
      return {
        vatLabel: "Sales / Output VAT",
        disclaimer:
          "Sales / Output VAT only — represents VAT charged on sales and is not by itself the final VAT payable (input VAT on purchases is not deducted).",
        salesIncl: 0,
        outputVat: 0,
        salesExcl: 0,
        vatableExcl: 0,
        zeroExemptExcl: 0,
        effectiveRate: 0,
      };
    }
    const salesExcl = num(pick(row, "net_sales_excl_vat"));
    const outputVat = num(pick(row, "net_output_vat"));
    const salesIncl = num(pick(row, "net_sales_incl_vat")) || salesExcl + outputVat;
    return {
      vatLabel: pick(row, "vat_label") || "Sales / Output VAT",
      disclaimer:
        pick(row, "vat_scope_disclaimer") ||
        "Sales / Output VAT only — not final VAT payable (input VAT on purchases is not deducted).",
      salesIncl,
      outputVat,
      salesExcl,
      vatableExcl: num(pick(row, "vatable_sales_excl_vat")),
      zeroExemptExcl: num(pick(row, "zero_rated_exempt_sales_excl_vat")),
      effectiveRate:
        pick(row, "effective_output_vat_rate_perc") !== undefined
          ? num(pick(row, "effective_output_vat_rate_perc"))
          : salesExcl > 0
          ? (outputVat / salesExcl) * 100
          : 0,
    };
  }, [vatBreakdown]);

  const monthlySeries = useMemo(() => {
    const rows = Array.isArray(vatBreakdown?.monthly) ? vatBreakdown.monthly : [];
    return {
      rows,
      categories: rows.map((r) => pick(r, "month_label", "month_key") || "-"),
      series: [
        {
          name: "Net Sales (Excl. VAT)",
          data: rows.map((r) => num(pick(r, "net_sales_excl_vat"))),
        },
        {
          name: "Sales / Output VAT",
          data: rows.map((r) => num(pick(r, "net_output_vat"))),
        },
      ],
    };
  }, [vatBreakdown]);

  const chartColors = getChartColorsArray('["--vz-primary", "--vz-warning"]');
  const chartOptions = useMemo(
    () => ({
      chart: { type: "bar", stacked: true, height: 260, toolbar: { show: false } },
      plotOptions: { bar: { horizontal: false, columnWidth: "42%", borderRadius: 4 } },
      dataLabels: { enabled: false },
      colors: chartColors,
      xaxis: {
        categories: monthlySeries.categories,
        axisTicks: { show: false },
        axisBorder: { show: false },
        labels: { style: { fontSize: "11px", colors: "#878a99" } },
      },
      yaxis: {
        labels: {
          formatter: (val) => {
            if (val == null || isNaN(val)) return "KES 0";
            if (Math.abs(val) >= 1_000_000) return `KES ${(val / 1_000_000).toFixed(1)}M`;
            if (Math.abs(val) >= 1_000) return `KES ${(val / 1_000).toFixed(0)}K`;
            return `KES ${formatAmount(val, 0)}`;
          },
          style: { colors: ["#878a99"] },
        },
      },
      tooltip: {
        shared: true,
        intersect: false,
        y: { formatter: (val) => `KES ${formatAmount(val || 0, 2)}` },
      },
      legend: { position: "top", horizontalAlign: "right" },
      grid: { borderColor: "#f1f1f1" },
    }),
    [chartColors, monthlySeries.categories]
  );

  const handleExportExcel = () => {
    if (activeTab === "tax") {
      const rows = (vatBreakdown?.byTaxCode || []).map((r) => ({
        "Tax Code": pick(r, "tax_code") || "-",
        Description: pick(r, "tax_description") || "-",
        "Statutory Rate %": num(pick(r, "statutory_rate_perc")).toFixed(2),
        "Sales Incl. VAT (KES)": money(num(pick(r, "net_sales_incl_vat"))),
        "Sales / Output VAT (KES)": money(num(pick(r, "net_output_vat"))),
        "Net Sales Excl. VAT (KES)": money(num(pick(r, "net_sales_excl_vat"))),
        "Effective Rate %": num(pick(r, "effective_output_vat_rate_perc")).toFixed(2),
      }));
      exportToExcel(rows, `Output_VAT_By_TaxCode_${exportStamp()}`);
      return;
    }
    if (activeTab === "branch") {
      const rows = (vatBreakdown?.byBranch || []).map((r) => ({
        Branch: cleanBranchName(pick(r, "branch_name") || String(pick(r, "branch_code") || "-")),
        "Sales Incl. VAT (KES)": money(num(pick(r, "net_sales_incl_vat"))),
        "Sales / Output VAT (KES)": money(num(pick(r, "net_output_vat"))),
        "Net Sales Excl. VAT (KES)": money(num(pick(r, "net_sales_excl_vat"))),
        "Effective Rate %": num(pick(r, "effective_output_vat_rate_perc")).toFixed(2),
      }));
      exportToExcel(rows, `Output_VAT_By_Branch_${exportStamp()}`);
      return;
    }
    if (activeTab === "drilldown") {
      const rows = drilldownRows.map((r) => ({
        Document: pick(r, "document_number") || "-",
        Date: formatDate(pick(r, "sale_date")),
        Type: pick(r, "transaction_type") || "-",
        Branch: cleanBranchName(pick(r, "branch_name") || "-"),
        "Sales Incl. VAT (KES)": money(num(pick(r, "sales_incl_vat"))),
        "Sales / Output VAT (KES)": money(num(pick(r, "output_vat_amount"))),
        "Net Sales Excl. VAT (KES)": money(num(pick(r, "sales_excl_vat"))),
      }));
      exportToExcel(rows, `Output_VAT_Documents_${exportStamp()}`);
      return;
    }

    const rows = monthlySeries.rows.map((r) => ({
      Month: pick(r, "month_label", "month_key") || "-",
      "Sales Incl. VAT (KES)": money(num(pick(r, "net_sales_incl_vat"))),
      "Sales / Output VAT (KES)": money(num(pick(r, "net_output_vat"))),
      "Net Sales Excl. VAT (KES)": money(num(pick(r, "net_sales_excl_vat"))),
      "VATable Sales Excl. (KES)": money(num(pick(r, "vatable_sales_excl_vat"))),
      "Zero/Exempt Sales Excl. (KES)": money(num(pick(r, "zero_rated_exempt_sales_excl_vat"))),
      "Effective VAT %": num(pick(r, "effective_output_vat_rate_perc")).toFixed(2),
    }));
    exportToExcel(rows, `Sales_Output_VAT_Monthly_${exportStamp()}`);
  };

  return (
    <Card className="card-height-100" id="vat-breakdown-card">
      <CardHeader className="border-0 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h4 className="card-title mb-0">
            VAT Breakdown <span className="badge bg-warning-subtle text-warning ms-1 fs-11">{summary.vatLabel}</span>
          </h4>
          <small className="text-muted">
            Effective output VAT rate: <strong>{summary.effectiveRate.toFixed(2)}%</strong> · {appliedFilters.startDate}{" "}
            - {appliedFilters.endDate}
          </small>
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <Nav pills className="nav-pills-custom bg-light rounded p-1" style={{ fontSize: "12px" }}>
            {[
              { id: "monthly", label: "Monthly" },
              { id: "tax", label: "Tax Code" },
              { id: "branch", label: "Branch" },
              { id: "drilldown", label: "Docs" },
            ].map((t) => (
              <NavItem key={t.id}>
                <NavLink
                  href="#"
                  className={`py-1 px-2 ${activeTab === t.id ? "active" : "text-muted"}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab(t.id);
                  }}
                >
                  {t.label}
                </NavLink>
              </NavItem>
            ))}
          </Nav>
          <CardExportButtons onExport={handleExportExcel} targetId="vat-breakdown-card" title="Sales Output VAT Breakdown" />
        </div>
      </CardHeader>

      <CardBody className="pt-0 d-flex flex-column justify-content-between">
        <div>
          {/* 3-Metric Summary Strip */}
          <div className="row g-2 mb-3">
            <div className="col-sm-4">
              <div className="p-2 rounded bg-light border">
                <div className="text-muted fs-11">Sales (Incl. VAT)</div>
                <div className={`fw-semibold fs-15 ${summaryError ? "text-danger" : "text-primary"}`}>
                  {summaryError ? "—" : formatCurrency(summary.salesIncl, "KES", 2)}
                </div>
              </div>
            </div>
            <div className="col-sm-4">
              <div className="p-2 rounded bg-warning-subtle border border-warning-subtle">
                <div className="text-warning fs-11 fw-medium">{summary.vatLabel}</div>
                <div className={`fw-semibold fs-15 ${summaryError ? "text-danger" : "text-warning"}`}>
                  {summaryError ? "—" : formatCurrency(summary.outputVat, "KES", 2)}
                </div>
              </div>
            </div>
            <div className="col-sm-4">
              <div className="p-2 rounded bg-light border">
                <div className="text-muted fs-11">Net Sales (Excl. VAT)</div>
                <div className={`fw-semibold fs-15 ${summaryError ? "text-danger" : "text-success"}`}>
                  {summaryError ? "—" : formatCurrency(summary.salesExcl, "KES", 2)}
                </div>
              </div>
            </div>
          </div>

          {activeTab === "monthly" && (
            <TrendCardBody
              loading={loadingVATBreakdown}
              error={monthlyError}
              errorTitle="Failed to load VAT breakdown"
              empty={!monthlySeries.rows.length}
              emptyMessage="No VAT data for the selected period"
              height={260}
            >
              <ReactApexChart
                dir="ltr"
                options={chartOptions}
                series={monthlySeries.series}
                type="bar"
                height={260}
                className="apex-charts"
              />
            </TrendCardBody>
          )}

          {activeTab === "tax" && (
            <div className="table-responsive" style={{ maxHeight: "260px", overflowY: "auto" }} onMouseLeave={clearTooltip}>
              <table
                className="table table-sm table-nowrap align-middle mb-0"
                style={{ tableLayout: "fixed", width: "100%" }}
              >
                <colgroup>
                  <col style={{ width: "24%" }} />
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "19%" }} />
                </colgroup>
                <thead className="table-light text-muted sticky-top">
                  <tr>
                    <th className="text-truncate" {...getCellTooltipHandlers("Column", "Tax Code")}>
                      Tax Code
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Rate %")}>
                      Rate %
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Sales Incl.")}>
                      Sales Incl.
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Output VAT")}>
                      Output VAT
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Net Excl.")}>
                      Net Excl.
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loadingVATBreakdown ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4">
                        <Spinner size="sm" color="primary" />
                      </td>
                    </tr>
                  ) : taxCodeError ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-danger">
                        <i className="ri-error-warning-line fs-20 d-block mb-1" />
                        <div className="fw-medium">Failed to load tax code breakdown</div>
                        <small>{getErrorMessage(taxCodeError)}</small>
                      </td>
                    </tr>
                  ) : !(vatBreakdown?.byTaxCode || []).length ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-muted">
                        No tax code breakdown for the selected period.
                      </td>
                    </tr>
                  ) : (
                    vatBreakdown.byTaxCode.map((r, idx) => {
                      const desc = pick(r, "tax_description") || pick(r, "tax_code") || "-";
                      const code = pick(r, "tax_code") || "-";
                      const taxLabel = `${desc} (${code})`;
                      const rateText = `${num(pick(r, "statutory_rate_perc")).toFixed(1)}%`;
                      const salesInclText = formatAmount(pick(r, "net_sales_incl_vat"));
                      const outputVatText = formatAmount(pick(r, "net_output_vat"));
                      const netExclText = formatAmount(pick(r, "net_sales_excl_vat"));
                      return (
                        <tr key={pick(r, "tax_code") || idx}>
                          <td
                            className="text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Tax Code", taxLabel)}
                          >
                            <span className="fw-medium">{desc}</span>
                            <small className="text-muted ms-1">({code})</small>
                          </td>
                          <td
                            className="text-end text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Rate %", rateText)}
                          >
                            {rateText}
                          </td>
                          <td
                            className="text-end text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Sales Incl.", salesInclText)}
                          >
                            {salesInclText}
                          </td>
                          <td
                            className="text-end text-warning fw-medium text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Output VAT", outputVatText)}
                          >
                            {outputVatText}
                          </td>
                          <td
                            className="text-end text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Net Excl.", netExclText)}
                          >
                            {netExclText}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "branch" && (
            <div className="table-responsive" style={{ maxHeight: "260px", overflowY: "auto" }} onMouseLeave={clearTooltip}>
              <table
                className="table table-sm table-nowrap align-middle mb-0"
                style={{ tableLayout: "fixed", width: "100%" }}
              >
                <colgroup>
                  <col style={{ width: "24%" }} />
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "19%" }} />
                </colgroup>
                <thead className="table-light text-muted sticky-top">
                  <tr>
                    <th className="text-truncate" {...getCellTooltipHandlers("Column", "Branch")}>
                      Branch
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Sales Incl.")}>
                      Sales Incl.
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Output VAT")}>
                      Output VAT
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Net Excl.")}>
                      Net Excl.
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Eff. %")}>
                      Eff. %
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loadingVATBreakdown ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4">
                        <Spinner size="sm" color="primary" />
                      </td>
                    </tr>
                  ) : branchError ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-danger">
                        <i className="ri-error-warning-line fs-20 d-block mb-1" />
                        <div className="fw-medium">Failed to load branch VAT breakdown</div>
                        <small>{getErrorMessage(branchError)}</small>
                      </td>
                    </tr>
                  ) : !(vatBreakdown?.byBranch || []).length ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-muted">
                        No branch VAT breakdown for the selected period.
                      </td>
                    </tr>
                  ) : (
                    vatBreakdown.byBranch.map((r, idx) => {
                      const branchName = cleanBranchName(pick(r, "branch_name") || String(pick(r, "branch_code") || "-"));
                      const salesInclText = formatAmount(pick(r, "net_sales_incl_vat"));
                      const outputVatText = formatAmount(pick(r, "net_output_vat"));
                      const netExclText = formatAmount(pick(r, "net_sales_excl_vat"));
                      const effPctText = `${num(pick(r, "effective_output_vat_rate_perc")).toFixed(1)}%`;
                      return (
                        <tr key={pick(r, "branch_id", "branch_code") || idx}>
                          <td
                            className="fw-medium text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Branch", branchName)}
                          >
                            {branchName}
                          </td>
                          <td
                            className="text-end text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Sales Incl.", salesInclText)}
                          >
                            {salesInclText}
                          </td>
                          <td
                            className="text-end text-warning fw-medium text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Output VAT", outputVatText)}
                          >
                            {outputVatText}
                          </td>
                          <td
                            className="text-end text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Net Excl.", netExclText)}
                          >
                            {netExclText}
                          </td>
                          <td
                            className="text-end text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Eff. %", effPctText)}
                          >
                            {effPctText}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "drilldown" && (
            <div className="table-responsive" style={{ maxHeight: "260px", overflowY: "auto" }} onMouseLeave={clearTooltip}>
              <table
                className="table table-sm table-nowrap align-middle mb-0"
                style={{ tableLayout: "fixed", width: "100%" }}
              >
                <colgroup>
                  <col style={{ width: "24%" }} />
                  <col style={{ width: "18%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "19%" }} />
                </colgroup>
                <thead className="table-light text-muted sticky-top">
                  <tr>
                    <th className="text-truncate" {...getCellTooltipHandlers("Column", "Document")}>
                      Document
                    </th>
                    <th className="text-truncate" {...getCellTooltipHandlers("Column", "Date")}>
                      Date
                    </th>
                    <th className="text-truncate" {...getCellTooltipHandlers("Column", "Type")}>
                      Type
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Sales Incl.")}>
                      Sales Incl.
                    </th>
                    <th className="text-end text-truncate" {...getCellTooltipHandlers("Column", "Output VAT")}>
                      Output VAT
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loadingDrilldown ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4">
                        <Spinner size="sm" color="primary" className="me-2" />
                        <span className="text-muted">Loading documents...</span>
                      </td>
                    </tr>
                  ) : errorDrilldown ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-danger">
                        <i className="ri-error-warning-line fs-20 d-block mb-1" />
                        <div className="fw-medium">Failed to load VAT documents</div>
                        <small>{getErrorMessage(errorDrilldown)}</small>
                      </td>
                    </tr>
                  ) : !drilldownRows.length ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-muted">
                        No VAT documents found for the selected period.
                      </td>
                    </tr>
                  ) : (
                    drilldownRows.map((r, idx) => {
                      const docNum = pick(r, "document_number") || "-";
                      const dateText = formatDate(pick(r, "sale_date"));
                      const typeText = pick(r, "transaction_type") || "-";
                      const salesInclText = formatAmount(pick(r, "sales_incl_vat"));
                      const outputVatText = formatAmount(pick(r, "output_vat_amount"));
                      return (
                        <tr key={`${pick(r, "document_number")}-${idx}`}>
                          <td
                            className="fw-medium text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Document", docNum)}
                          >
                            {docNum}
                          </td>
                          <td
                            className="text-muted fs-12 text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Date", dateText)}
                          >
                            {dateText}
                          </td>
                          <td
                            className="fs-12 text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Type", typeText)}
                          >
                            {typeText}
                          </td>
                          <td
                            className="text-end text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Sales Incl.", salesInclText)}
                          >
                            {salesInclText}
                          </td>
                          <td
                            className="text-end text-warning fw-medium text-truncate"
                            tabIndex={0}
                            {...getCellTooltipHandlers("Output VAT", outputVatText)}
                          >
                            {outputVatText}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Mandatory Sales/Output VAT Disclaimer */}
        <div className="alert alert-warning py-2 px-3 mb-0 mt-3 fs-12 d-flex align-items-start gap-2" role="alert">
          <i className="ri-information-line fs-15 flex-shrink-0 mt-1" />
          <div>
            <strong>{summary.vatLabel} only:</strong> {summary.disclaimer}
          </div>
        </div>

        <FloatingTooltip hoverInfo={hoverInfo} />
      </CardBody>
    </Card>
  );
};

export default VATBreakdown;
