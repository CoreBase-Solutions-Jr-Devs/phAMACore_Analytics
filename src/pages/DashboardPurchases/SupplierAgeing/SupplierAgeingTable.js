import React, { useMemo, useState } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Badge,
  Nav,
  NavItem,
  NavLink,
  Tooltip,
  Alert,
  UncontrolledTooltip,
} from "reactstrap";
import { createColumnHelper } from "@tanstack/react-table";

import TanstackTable from "../../../Components/Common/TanstackTable";
import { exportToExcel } from "../../../helpers/export_helper";
import CardExportButtons from "../../../Components/Common/CardExportButtons";
import SupplierLedgerDetails from "./SupplierLedgerDetails";

const columnHelper = createColumnHelper();

const ReceivablesTabs = [
  // {
  //   label: "All",
  //   value: "ALL",
  //   field: null,
  //   className: "bg-primary-subtle text-primary",
  //   activeClass: "bg-primary text-white",
  //   badgeClass: "bg-primary",
  // },
  // {
  //   label: "Current",
  //   value: "CURRENT",
  //   field: "current_0_30",
  //   className: "bg-success-subtle text-success",
  //   activeClass: "bg-success text-white",
  //   badgeClass: "bg-success",
  // },
  // {
  //   label: "31–60 Days",
  //   value: "31-60",
  //   field: "days_31_60",
  //   className: "bg-info-subtle text-info",
  //   activeClass: "bg-info text-white",
  //   badgeClass: "bg-info",
  // },
  // {
  //   label: "61–90 Days",
  //   value: "61-90",
  //   field: "days_61_90",
  //   className: "bg-warning-subtle text-warning",
  //   activeClass: "bg-warning text-dark",
  //   badgeClass: "bg-warning",
  // },
  // {
  //   label: "91–120 Days",
  //   value: "91-120",
  //   field: "days_91_120",
  //   className: "bg-danger-subtle text-danger",
  //   activeClass: "bg-danger text-white",
  //   badgeClass: "bg-danger",
  // },
  // {
  //   label: "120+ Days",
  //   value: "120+",
  //   field: "over_120",
  //   className: "bg-danger-subtle text-danger",
  //   activeClass: "bg-danger text-white",
  //   badgeClass: "bg-danger",
  // },
];

const formatAmount = (value) => Number(value ?? 0).toLocaleString("en-KE");

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-GB") : "-";

const getCustomerRisk = (customer) => {
  if (customer.over_120 != null) {
    return {
      label: "Critical",
      className: "bg-danger-subtle text-danger",
    };
  }

  if (customer.days_91_120 != null) {
    return {
      label: "Very High",
      className: "bg-danger-subtle text-danger",
    };
  }

  if (customer.days_61_90 != null) {
    return {
      label: "High",
      className: "bg-warning-subtle text-warning",
    };
  }

  if (customer.days_31_60 != null) {
    return {
      label: "Moderate",
      className: "bg-info-subtle text-info",
    };
  }

  if (customer.current_0_30 != null) {
    return {
      label: "Low",
      className: "bg-success-subtle text-success",
    };
  }

  return {
    label: "No Exposure",
    className: "bg-secondary-subtle text-secondary",
  };
};

const InsightCell = ({
  insight,
  id,
  supplierName,
  supplierCode,
    lastInvoiceDate,
  lastPaymentDate,
  balance,
  children,
}) => {
  return (
    <>
      <div id={id} className="h-100">
        {children}
      </div>

      {insight && (
        <UncontrolledTooltip
          placement="top"
          target={id}
          innerClassName="text-start p-3 bg-dark text-white border border-secondary rounded-3"
        >
          <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
            <span className="fw-bold text-white">Supplier Overview</span>

            <Badge className="bg-caramel-subtle text-caramel" pill>
              Insight
            </Badge>
          </div>

          <div className="mb-2">
            <div className="text-white-50 small">Supplier Name</div>
            <div className="fw-semibold text-white">{supplierName || "-"}</div>
          </div>

          <div className="mb-2">
            <div className="text-white-50 small">Supplier Code</div>
            <div className="fw-semibold text-white">{supplierCode || "-"}</div>
          </div>

          <div className="mb-3">
            <div className="text-white-50 small">Total Balance</div>
            <div className="fw-bold text-caramel">
              KES {formatAmount(balance)}
            </div>
          </div>
          <div className="mb-2">
  <div className="text-white-50 small">Last Invoice Date</div>
  <div className="fw-semibold text-white">
    {formatDate(lastInvoiceDate)}
  </div>
</div>

<div className="mb-3">
  <div className="text-white-50 small">Last Payment Date</div>
  <div className="fw-semibold text-white">
    {formatDate(lastPaymentDate)}
  </div>
</div>

          <div
            className="rounded p-2"
            style={{
              backgroundColor: "rgba(197, 140, 79, 0.12)",
              borderLeft: "4px solid #c58c4f",
            }}
          >
            <div className="text-caramel fw-semibold small mb-1">
              Action Insight
            </div>
            <div className="text-white">{insight}</div>
          </div>
        </UncontrolledTooltip>
      )}
    </>
  );
};

const SupplierAgeingTable = ({
  ageing = [],
  summary = [],
  detail = [],
  loading = false,
  error = null,
}) => {
  // const [activeTab, setActiveTab] = useState("ALL");
  const [globalFilter, setGlobalFilter] = useState("");
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  const selectedSupplierSummary = useMemo(() => {
    if (!selectedSupplier) return null;

    return summary.find((item) => item.cuscode === selectedSupplier.cuscode);
  }, [summary, selectedSupplier]);

  const selectedSupplierTransactions = useMemo(() => {
    if (!selectedSupplier) return [];

    return detail.filter((item) => item.cuscode === selectedSupplier.cuscode);
  }, [detail, selectedSupplier]);
  const columns = useMemo(
    () => [
      columnHelper.accessor(
        (row) => `${row.cusname ?? ""} ${row.cuscode ?? ""}`,
        {
          id: "supplier",
          header: "Supplier",
          cell: ({ row }) => (
       <InsightCell
  id={`insight-supplier-${row.index}`}
  insight={row.original.action_insight}
  supplierName={row.original.cusname}
  supplierCode={row.original.cuscode}
  balance={row.original.total_balance}
  lastInvoiceDate={row.original.last_invoice_date}
  lastPaymentDate={row.original.last_payment_date}
>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-sm p-0 border-0"
                  onClick={row.getToggleExpandedHandler()}
                  aria-label={
                    row.getIsExpanded()
                      ? "Collapse customer ledger"
                      : "Expand customer ledger"
                  }
                >
                  <i
  className={
    row.getIsExpanded()
      ? "ri-arrow-down-s-line"
      : "ri-arrow-right-s-line"
  }
  style={{
    fontSize: "18px",
    // color: "#c68e54",
  }}
/>
                </button>
                <div>
                  <div className="fw-semibold">
                    {row.original.cusname || "-"}
                  </div>
                  <small className="text-muted">
                    {row.original.cuscode || "-"}
                  </small>
                </div>
              </div>
            </InsightCell>
          ),
        },
      ),

      // columnHelper.accessor("account_type", {
      //   header: "AccType",
      //   cell: (info) => (
      //     <InsightCell
      //       id={`insight-account-${info.row.index}`}
      //       insight={info.row.original.action_insight}
      //       supplierName={info.row.original.cusname}
      //       supplierCode={info.row.original.cuscode}
      //       balance={info.row.original.total_balance}
      //     >
      //       {info.getValue() || "-"}
      //     </InsightCell>
      //   ),
      // }),

      columnHelper.accessor("total_balance", {
        header: "TotalBal(KES)",
        cell: (info) => (
          <InsightCell
            id={`insight-balance-${info.row.index}`}
            insight={info.row.original.action_insight}
            supplierName={info.row.original.cusname}
            supplierCode={info.row.original.cuscode}
            balance={info.row.original.total_balance}
            lastInvoiceDate={info.row.original.last_invoice_date}
            lastPaymentDate={info.row.original.last_payment_date}
          >
            <span className="fw-bold text-caramel">
              {formatAmount(info.getValue())}
            </span>
          </InsightCell>
        ),
      }),
      columnHelper.accessor("current_0_30", {
        header: () => (
          <div className="d-flex align-items-center gap-2">
            <span>0-30 Days</span>
            <Badge className="bg-caramel-subtle text-caramel" pill>
              Soon
            </Badge>
          </div>
        ),
        cell: () => (
          <div className="bg-light text-muted rounded px-2 py-1">
            <span className="small">Coming Soon</span>
          </div>
        ),
      }),

      columnHelper.accessor("days_31_60", {
        header: () => (
          <div className="d-flex align-items-center gap-2">
            <span>31-60 Days</span>
            <Badge className="bg-caramel-subtle text-caramel" pill>
              Soon
            </Badge>
          </div>
        ),
        cell: () => (
          <div className="bg-light text-muted rounded px-2 py-1">
            <span className="small">Coming Soon</span>
          </div>
        ),
      }),

      columnHelper.accessor("days_61_90", {
        header: () => (
          <div className="d-flex align-items-center gap-2">
            <span>61-90 Days</span>
            <Badge className="bg-caramel-subtle text-caramel" pill>
              Soon
            </Badge>
          </div>
        ),
        cell: () => (
          <div className="bg-light text-muted rounded px-2 py-1">
            <span className="small">Coming Soon</span>
          </div>
        ),
      }),

      columnHelper.accessor("days_91_120", {
        header: () => (
          <div className="d-flex align-items-center gap-2">
            <span>91-120 Days</span>
            <Badge className="bg-caramel-subtle text-caramel" pill>
              Soon
            </Badge>
          </div>
        ),
        cell: () => (
          <div className="bg-light text-muted rounded px-2 py-1">
            <span className="small">Coming Soon</span>
          </div>
        ),
      }),

      columnHelper.accessor("over_120", {
        header: () => (
          <div className="d-flex align-items-center gap-2">
            <span>Over 120 Days</span>
            <Badge className="bg-caramel-subtle text-caramel" pill>
              Soon
            </Badge>
          </div>
        ),
        cell: () => (
          <div className="bg-light text-muted rounded px-2 py-1">
            <span className="small">Coming Soon</span>
          </div>
        ),
      }),

      // columnHelper.accessor("last_invoice_date", {
      //   header: () => (
      //     <div className="d-flex align-items-center gap-2">
      //       <span>LastInvDate</span>
      //       <Badge className="bg-caramel-subtle text-caramel" pill>
      //         Soon
      //       </Badge>
      //     </div>
      //   ),
      //   cell: () => (
      //     <div className="bg-light text-muted rounded px-2 py-1 ">
      //       <span className="small">Coming Soon</span>
      //     </div>
      //   ),
      // }),

      // columnHelper.accessor("last_payment_date", {
      //   header: () => (
      //     <div className="d-flex align-items-center gap-2">
      //       <span>LastPaymentDate</span>
      //       <Badge className="bg-caramel-subtle text-caramel" pill>
      //         Soon
      //       </Badge>
      //     </div>
      //   ),
      //   cell: () => (
      //     <div className="bg-light text-muted rounded px-2 py-1 ">
      //       <span className="small">Coming Soon</span>
      //     </div>
      //   ),
      // }),

      columnHelper.accessor("risk", {
        header: () => (
          <div className="d-flex align-items-center gap-2">
            <span>Risk</span>
            <Badge className="bg-caramel-subtle text-caramel" pill>
              Soon
            </Badge>
          </div>
        ),
        cell: () => (
          <div className="bg-light text-muted rounded px-2 py-1">
            <Badge className="bg-caramel-subtle text-caramel" pill>
              Under Development
            </Badge>
          </div>
        ),
      }),
    ],
    [],
  );

  const handleExportExcel = () => {
    const exportData = ageing.map((item) => ({
      "Customer Name": item.cusname || "-",
      "Customer Code": item.cuscode || "-",
      "Account Type": item.account_type || "-",
      "Total Balance (KES)": Number(item.total_balance || 0),
      "Last Invoice Date": formatDate(item.last_invoice_date),
      "Last Payment Date": formatDate(item.last_payment_date),
      "Action Insight": item.action_insight || "-",
      Risk: getCustomerRisk(item).label,
    }));

    const today = new Date().toLocaleDateString("en-GB").replace(/\//g, "-");

    const selectedTab = ReceivablesTabs.find((tab) => tab.value === activeTab);

    const safeTabName = selectedTab.label.replace(/[^a-zA-Z0-9]+/g, "_");

    exportToExcel(exportData, `Receivables_Ageing_${safeTabName}_${today}`);
  };

  return (
    <Card id="receivables-ageing-details" className="shadow-sm">
      <CardHeader className="d-flex justify-content-between align-items-center flex-wrap pb-1 gap-2">
        <div>
          <h5 className="card-title mb-1">
            Supplier Outstanding Balances & Ageing Analysis
          </h5>
          <p className="text-muted mb-0">
            Analyse outstanding supplier balances across ageing periods, overdue
            amounts and identify payment priorities.
          </p>
        </div>

        <CardExportButtons
          title="Receivables Ageing Details"
          targetId="receivables-ageing-details"
          onExport={handleExportExcel}
        />
      </CardHeader>

      <CardBody>
        {error && (
          <Alert color="danger" className="mb-3">
            {typeof error === "string"
              ? error
              : error.message || "Failed to load receivables ageing data."}
          </Alert>
        )}

        <TanstackTable
          columns={columns}
          data={ageing}
          loading={loading}
          error={null}
          isGlobalFilter={true}
          isColumnFilter={false}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          customPageSize={10}
          searchInputWidth="450px"
          pageSizeOptions={[5, 10, 20, 30, 50]}
          SearchPlaceholder="Search customers..."
          showPagination={true}
          showPageSize={true}
          emptyMessage="No receivables ageing records available."
          renderSubComponent={({ row }) => {
            const supplier = row.original;

            const supplierSummary = summary.find(
              (item) => item.cuscode === supplier.cuscode,
            );

            const supplierTransactions = detail.filter(
              (item) => item.cuscode === supplier.cuscode,
            );

            return (
              <div className="p-3 border-start border-3 border-primary">
                {supplierSummary ? (
                  <SupplierLedgerDetails
                    summary={supplierSummary}
                    transactions={supplierTransactions}
                    loading={loading}
                    error={error}
                  />
                ) : (
                  <div className="text-muted small py-3">
                    No ledger summary available for this supplier.
                  </div>
                )}
              </div>
            );
          }}
          toolbarContent={
            <Nav
              pills
              className="nav-tabs-custom flex-wrap gap-1"
              role="tablist"
            >
              {ReceivablesTabs.map((tab) => {
                const isActive = activeTab === tab.value;

                return (
                  <NavItem key={tab.value}>
                    <NavLink
                      href="#"
                      active={isActive}
                      onClick={(event) => {
                        event.preventDefault();
                        setActiveTab(tab.value);
                      }}
                      className={`px-2 py-1 ${
                        isActive ? tab.activeClass : tab.className
                      }`}
                      style={{
                        whiteSpace: "nowrap",
                        cursor: "pointer",
                        fontSize: "11px",
                        borderRadius: "6px",
                      }}
                    >
                      {tab.label} (
                      {tab.field
                        ? ageing.filter(
                            (item) => Number(item[tab.field] ?? 0) !== 0,
                          ).length
                        : ageing.length}
                      )
                    </NavLink>
                  </NavItem>
                );
              })}
            </Nav>
          }
          tableClass="table align-middle table-hover table-bordered table-striped"
          theadClass="table-light"
        />
      </CardBody>
    </Card>
  );
};

export default SupplierAgeingTable;
