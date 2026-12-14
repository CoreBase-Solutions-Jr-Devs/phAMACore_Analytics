import { Card, CardBody, Row, Col, Badge, Nav, NavItem, NavLink,  UncontrolledTooltip, } from "reactstrap";
import React, { useMemo, useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import TanstackTable from "../../../Components/Common/TanstackTable";
import { exportToExcel } from "../../../helpers/export_helper";
import CardExportButtons from "../../../Components/Common/CardExportButtons";

const columnHelper = createColumnHelper();

const formatAmount = (value) =>
  Number(value ?? 0).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-GB") : "-";

const TransactionInsight = ({
  id,
  cusname,
  reference,
  period,
  curr_amount,
  curr_code,
  curr_name,
  exch_rate,
  pay_mode,
  narration,
  insight,
  children,
}) => (
  <>
    <div id={id}>{children}</div>

    {(narration || insight || cusname || reference) && (
   <UncontrolledTooltip
  placement="top"
  target={id}
  innerClassName="text-start p-3 bg-dark text-white border border-secondary rounded-3 w-100"
>
  <div className="fw-bold text-white mb-3">
    Transaction Overview
  </div>

  <div className="d-flex flex-wrap gap-3">

   <div className="d-flex flex-wrap gap-4 mb-2">

  <div>
    <div className="text-white-50 small">Reference</div>
    <div className="text-white">{reference || "-"}</div>
  </div>

  <div>
    <div className="text-white-50 small">Period</div>
    <div className="text-white">{period || "-"}</div>
  </div>

  <div>
    <div className="text-white-50 small">Exchange Rate</div>
    <div className="text-white">{exch_rate ?? "-"}</div>
  </div>

</div>

    <div>
      <div className="text-white-50 small">Currency Amount</div>
      <div className="text-white">{curr_amount ?? "-"}</div>
    </div>

    <div>
      <div className="text-white-50 small">Currency</div>
      <div className="text-white">{curr_name || curr_code || "-"}</div>
    </div>

    <div>
      <div className="text-white-50 small">Narration</div>
      <div className="text-white">{narration || "No narration available"}</div>
    </div>

  </div>

  <div
    className="rounded p-2 mt-3"
    style={{
      backgroundColor: "rgba(197, 140, 79, 0.12)",
      borderLeft: "4px solid #c58c4f",
    }}
  >
    <div className="text-caramel fw-semibold small mb-1">
      Action Insight
    </div>
    <div className="text-white">
      {insight || "No action insight available"}
    </div>
  </div>
</UncontrolledTooltip>
    )}
  </>
);

const CustomerLedgerDetails = ({
  summary,
  transactions = [],
  loading = false,
  error = null,
}) => {
const columns = useMemo(
  () => [
 columnHelper.accessor("doc_ref", {
  header: "DocRef",
  cell: (info) => {
    const row = info.row.original;

    return (
      <TransactionInsight
        id={`transaction-insight-${info.row.index}`}
        reference={row.doc_ref}
        period={row.period}
        curr_amount={row.curr_amount}
        curr_code={row.curr_code}
        curr_name={row.curr_name}
        exch_rate={row.exch_rate}
        narration={row.narration}
        insight={row.action_insight}
      >
        <span className="fw-medium text-caramel">
          {info.getValue() || "-"}
        </span>
      </TransactionInsight>
    );
  },
}),

  columnHelper.accessor("trans_date", {
  header: "Date",
  cell: (info) => (
     <TransactionInsight
        id={`transaction-insight-${info.row.index}`}
        reference={info.row.original.doc_ref}
        period={info.row.original.period}
        curr_amount={info.row.original.curr_amount}
        curr_code={info.row.original.curr_code}
        curr_name={info.row.original.curr_name}
        exch_rate={info.row.original.exch_rate}
        narration={info.row.original.narration}
        insight={info.row.original.action_insight}
      >
    <span className="text-success">
      {formatDate(info.getValue())}
    </span>
    </TransactionInsight>
  ),
}),

columnHelper.accessor("trans_type", {
  header: "TransactionType",
  cell: (info) => {
    const row = info.row.original;

    return (
            <TransactionInsight
        id={`transaction-insight-${info.row.index}`}
        reference={row.doc_ref}
        period={row.period}
        curr_amount={row.curr_amount}
        curr_code={row.curr_code}
        curr_name={row.curr_name}
        exch_rate={row.exch_rate}
        narration={row.narration}
        insight={row.action_insight}
      >
       <span className="fw-medium text-caramel">
        {row.trans_type || "-"}
      </span>
      </TransactionInsight>
    );
  },
}),

columnHelper.accessor("branch_name", {
  header: "Branch",
  cell: (info) => {
    const row = info.row.original;

    return (
      <TransactionInsight
        id={`transaction-insight-branch-${info.row.index}`}
        reference={row.doc_ref}
        period={row.period}
        curr_amount={row.curr_amount}
        curr_code={row.curr_code}
        curr_name={row.curr_name}
        exch_rate={row.exch_rate}
        narration={row.narration}
        insight={row.action_insight}
      >
        <span>
          {info.getValue()?.replace(/^AXCESS PHARMACY\s*-\s*/i, "") || "-"}
        </span>
      </TransactionInsight>
    );
  },
}),

    columnHelper.accessor("pay_mode", {
  header: "PaymentMode",
  cell: (info) => {
    const row = info.row.original;

    return (
      <TransactionInsight
        id={`transaction-insight-payment-${info.row.index}`}
        reference={row.doc_ref}
        period={row.period}
        curr_amount={row.curr_amount}
        curr_code={row.curr_code}
        curr_name={row.curr_name}
        exch_rate={row.exch_rate}
        narration={row.narration}
        insight={row.action_insight}
      >
        <span>{info.getValue() || "-"}</span>
      </TransactionInsight>
    );
  },
}),

    columnHelper.accessor("debit", {
      header: "Debit(KES)",
      cell: (info) => (
                        <TransactionInsight
        id={`transaction-insight-${info.row.index}`}
        reference={info.row.original.doc_ref}
        period={info.row.original.period}
        curr_amount={info.row.original.curr_amount}
        curr_code={info.row.original.curr_code}
        curr_name={info.row.original.curr_name}
        exch_rate={info.row.original.exch_rate}
        narration={info.row.original.narration}
        insight={info.row.original.action_insight}
      >
        <span className="text-danger fw-medium">
          {formatAmount(info.getValue())}
        </span>
        </TransactionInsight>
      ),
    }),

    columnHelper.accessor("credit", {
      header: "Credit(KES)",
      cell: (info) => (
                              <TransactionInsight
        id={`transaction-insight-${info.row.index}`}
        reference={info.row.original.doc_ref}
        period={info.row.original.period}
        curr_amount={info.row.original.curr_amount}
        curr_code={info.row.original.curr_code}
        curr_name={info.row.original.curr_name}
        exch_rate={info.row.original.exch_rate}
        narration={info.row.original.narration}
        insight={info.row.original.action_insight}
      >
        <span className="text-success fw-medium">
          {formatAmount(info.getValue())}
        </span>
        </TransactionInsight>
      ),
    }),

    columnHelper.accessor("running_balance", {
      header: "RunningBalance(KES)",
      cell: (info) => (
                                      <TransactionInsight
        id={`transaction-insight-${info.row.index}`}
        reference={info.row.original.doc_ref}
        period={info.row.original.period}
        curr_amount={info.row.original.curr_amount}
        curr_code={info.row.original.curr_code}
        curr_name={info.row.original.curr_name}
        exch_rate={info.row.original.exch_rate}
        narration={info.row.original.narration}
        insight={info.row.original.action_insight}
      >
        <span className="fw-medium text-secondary">
          {formatAmount(info.getValue())}
        </span>
        </TransactionInsight>
      ),
    }),

  ],
  [],
);

const handleExportExcel = () => {
  const transactionColumns = {
    "Document Reference": "",
    "Transaction Date": "",
    "Transaction Type": "",
    Branch: "",
    "Payment Mode": "",
    "Debit (KES)": "",
    "Credit (KES)": "",
    "Running Balance (KES)": "",
    "Currency Amount": "",
    "Currency Code": "",
    "Currency Name": "",
    "Exchange Rate": "",
    Period: "",
    Narration: "",
    "Action Insight": "",
  };

  const summaryData = [
    ["Total Invoiced", summary?.total_invoiced],
    ["Credit Notes", summary?.total_credit_notes],
    ["Total Journals", summary?.total_journals],
    ["Net Invoiced", summary?.net_invoiced],
    ["Total Settled", summary?.total_settled],
    ["Current Balance", summary?.current_balance],
    ["Days Since Last Payment", summary?.days_since_last_payment ?? "-"],
    ["Transactions", summary?.transaction_count ?? transactions.length],
  ];

  const transactionData = transactions.map((item) => ({
    ...transactionColumns,
    "Document Reference": item.doc_ref || "-",
    "Transaction Date": formatDate(item.trans_date),
    "Transaction Type": item.trans_type || "-",
    Branch:
      item.branch_name?.replace(/^AXCESS PHARMACY\s*-\s*/i, "") || "-",
    "Payment Mode": item.pay_mode || "-",
    "Debit (KES)": Number(item.debit || 0),
    "Credit (KES)": Number(item.credit || 0),
    "Running Balance (KES)": Number(item.running_balance || 0),
    "Currency Amount": Number(item.curr_amount || 0),
    "Currency Code": item.curr_code || "-",
    "Currency Name": item.curr_name || "-",
    "Exchange Rate": Number(item.exch_rate || 0),
    Period: item.period || "-",
    Narration: item.narration || "-",
    "Action Insight": item.action_insight || "-",
  }));

  const exportData = [
    {
      Section: "CUSTOMER LEDGER SUMMARY",
      Metric: "",
      Amount: "",
      ...transactionColumns,
    },

    ...summaryData.map(([metric, amount]) => ({
      Section: "SUMMARY",
      Metric: metric,
      Amount: amount,
      ...transactionColumns,
    })),

    {
      Section: "",
      Metric: "",
      Amount: "",
      ...transactionColumns,
    },

    {
      Section: "CUSTOMER LEDGER TRANSACTIONS",
      Metric: "",
      Amount: "",
      ...transactionColumns,
    },

    ...transactionData.map((item) => ({
      Section: "TRANSACTION",
      Metric: "",
      Amount: "",
      ...item,
    })),
  ];

  const today = new Date().toISOString().split("T")[0];

  exportToExcel(exportData, `Customer_Ledger_${today}`);
};

  return (
    <div className="bg-light p-3 border-top">
{summary?.action_insight && (
  <Row className="mt-1">
    <Col xs="12">
      <div className="alert alert-info mb-1 py-1 px-2 d-flex align-items-center gap-2">
        <i className="ri-alert-line fs-5"></i>
        <div>
                    <strong className="me-2">Customer Account Insight:</strong>
         {summary.action_insight}
        </div>
      </div>
    </Col>
  </Row>
)}

<div
  className="bg-white rounded border p-2 mb-3"
  id="customer-ledger-widgets"
>
  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">

    <div>
      <small className="text-muted d-block">Total Invoiced</small>
      <h6 className="mb-0 fw-semibold text-secondary">
        KES {formatAmount(summary?.total_invoiced)}
      </h6>
    </div>

    <div style={{ borderLeft: "1px solid #ced4da", height: "30px" }} />

    <div>
      <small className="text-muted d-block">Credit Notes</small>
      <h6 className="mb-0 fw-semibold text-danger">
        KES {formatAmount(summary?.total_credit_notes)}
      </h6>
    </div>

    <div style={{ borderLeft: "1px solid #ced4da", height: "30px" }} />

    <div>
      <small className="text-muted d-block">Total Journals</small>
      <h6 className="mb-0 fw-semibold text-warning">
        KES {formatAmount(summary?.total_journals)}
      </h6>
    </div>

    <div style={{ borderLeft: "1px solid #ced4da", height: "30px" }} />

    <div>
      <small className="text-muted d-block">Net Invoiced</small>
      <h6 className="mb-0 fw-semibold text-info">
        KES {formatAmount(summary?.net_invoiced)}
      </h6>
    </div>

    <div style={{ borderLeft: "1px solid #ced4da", height: "30px" }} />

    <div>
      <small className="text-muted d-block">Total Settled</small>
      <h6 className="mb-0 fw-semibold text-success">
        KES {formatAmount(summary?.total_settled)}
      </h6>
    </div>

    <div style={{ borderLeft: "1px solid #ced4da", height: "30px" }} />

    <div>
      <small className="text-muted d-block">Current Balance</small>
      <h6 className="mb-0 fw-semibold text-caramel">
        KES {formatAmount(summary?.current_balance)}
      </h6>
    </div>

    <div style={{ borderLeft: "1px solid #ced4da", height: "30px" }} />

    <div>
      <small className="text-muted d-block">Days Since Last Payment</small>
      <h6 className="mb-0 fw-semibold text-warning">
        {summary?.days_since_last_payment ?? "-"}
      </h6>
    </div>

<div style={{ borderLeft: "1px solid #ced4da", height: "30px" }} />

<div>
  <small className="text-muted d-block">Transactions</small>
  <h6 className="mb-0 fw-semibold text-primary">
    {Number(summary?.transaction_count ?? transactions.length).toLocaleString("en-KE")}
  </h6>
</div>

  </div>
</div>

     <div className="d-flex justify-content-between align-items-center flex-wrap pb-1 gap-2">
  <div>
    <h5 className="card-title mb-1">
      Customer Ledger Transaction Details
    </h5>
    <p className="text-muted mb-0">
      Review customer invoices, receipts and running balances
      to track account activity and outstanding amounts.
    </p>
  </div>

 <CardExportButtons
  title="Customer Ledger Transaction Details"
  targetId="customer-ledger-widgets"
  onExport={handleExportExcel}
/>
</div>

      {error && (
        <div className="alert alert-danger">
          {typeof error === "string" ? error : error.message}
        </div>
      )}

<TanstackTable
  columns={columns}
  data={transactions}
  loading={loading}
  error={null}
  isGlobalFilter={true}
  isColumnFilter={false}
  customPageSize={10}
    searchInputWidth="450px"
  pageSizeOptions={[5, 10, 20, 50]}
  SearchPlaceholder="Search transactions..."
  showPagination={true}
  showPageSize={true}
  emptyMessage="No customer transactions available."
  tableClass="table align-middle table-hover table-bordered"
  theadClass="table-light"
/>
    </div>
  );
};

export default CustomerLedgerDetails;