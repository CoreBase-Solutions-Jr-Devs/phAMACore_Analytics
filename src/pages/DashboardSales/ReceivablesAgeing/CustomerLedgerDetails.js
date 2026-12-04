import { Card, CardBody, Row, Col, Badge, Nav, NavItem, NavLink,  UncontrolledTooltip, } from "reactstrap";
import React, { useMemo, useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import TanstackTable from "../../../Components/Common/TanstackTable";

const columnHelper = createColumnHelper();

const formatAmount = (value) =>
  Number(value ?? 0).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-GB") : "-";

// const InsightCell = ({
//   id,
//   insight,
//   customerName,
//   narration,
//   transaction,
//   children,
// }) => {
//   return (
//     <>
//       <div id={id} className="h-100">
//         {children}
//       </div>

//       {insight && (
//         <UncontrolledTooltip
//           placement="top"
//           target={id}
//           innerClassName="text-start p-3 bg-dark text-white border border-secondary rounded-3"
//         >
//           <div className="fw-bold text-white mb-3">
//             Transaction Overview
//           </div>

//           {Object.entries({
//             "Customer Name": customerName,
            
//             "Currency Amount": formatAmount(transaction?.curr_amount),
//             "Currency Code": transaction?.curr_code,
//             "Currency Name": transaction?.curr_name,
//             "Exchange Rate": transaction?.exch_rate,
//             "Period": transaction?.period,
//             "Narration": narration,
//           }).map(([label, value]) => (
//             <div className="mb-2" key={label}>
//               <div className="text-white-50 small">{label}</div>
//               <div className="text-white fw-semibold">
//                 {value ?? "-"}
//               </div>
//             </div>
//           ))}

//           <div
//             className="rounded p-2 mt-3"
//             style={{
//               backgroundColor: "rgba(197, 140, 79, 0.12)",
//               borderLeft: "4px solid #c58c4f",
//             }}
//           >
//             <div className="text-caramel fw-semibold small mb-1">
//               Action Insight
//             </div>
//             <div className="text-white">{insight}</div>
//           </div>
//         </UncontrolledTooltip>
//       )}
//     </>
//   );
// };


const CustomerLedgerDetails = ({
  summary,
  transactions = [],
  loading = false,
  error = null,
}) => {
//  const [activeTab, setActiveTab] = useState("all");
const columns = useMemo(
  () => [
    // columnHelper.accessor("row_num", {
    //   header: "Row No.",
    //   cell: (info) => info.getValue() ?? "-",
    // }),

    // columnHelper.accessor("cusname", {
    //   header: "Customer Name",
    //   cell: (info) => info.getValue() || "-",
    // }),

    // columnHelper.accessor("account_type", {
    //   header: "Account Type",
    //   cell: (info) => info.getValue() || "-",
    // }),
   columnHelper.accessor("doc_ref", {
      header: "DocRef",
      cell: (info) => (
        <span className="fw-medium">
          {info.getValue() || "-"}
        </span>
      ),
    }),

  columnHelper.accessor("trans_date", {
  header: "Date",
  cell: (info) => (
    <span className="text-success">
      {formatDate(info.getValue())}
    </span>
  ),
}),

columnHelper.accessor("trans_type", {
  header: "TransactionType",
  cell: (info) => {
    const row = info.row.original;

    return (
       <span className="fw-medium text-caramel">
        {row.trans_type || "-"}
      </span>
    );
  },
}),

    // columnHelper.accessor("source_table", {
    //   header: "Source Table",
    //   cell: (info) => info.getValue() || "-",
    // }),

    // columnHelper.accessor("branch_code", {
    //   header: "Branch Code",
    //   cell: (info) => info.getValue() ?? "-",
    // }),

    columnHelper.accessor("branch_name", {
      header: "Branch",
      cell: (info) =>
        info.getValue()?.replace(/^AXCESS PHARMACY\s*-\s*/i, "") || "-",
    }),

    // columnHelper.accessor("period", {
    //   header: "Period",
    //   cell: (info) => info.getValue() || "-",
    // }),

    columnHelper.accessor("pay_mode", {
      header: "PaymentMode",
      cell: (info) => info.getValue() || "-",
    }),

    columnHelper.accessor("debit", {
      header: "Debit(KES)",
      cell: (info) => (
        <span className="text-danger fw-medium">
          {formatAmount(info.getValue())}
        </span>
      ),
    }),

    columnHelper.accessor("credit", {
      header: "Credit(KES)",
      cell: (info) => (
        <span className="text-success fw-medium">
          {formatAmount(info.getValue())}
        </span>
      ),
    }),

    columnHelper.accessor("running_balance", {
      header: "RunningBalance(KES)",
      cell: (info) => (
        <span className="fw-medium text-secondary">
          {formatAmount(info.getValue())}
        </span>
      ),
    }),

    // columnHelper.accessor("curr_amount", {
    //   header: "Currency Amount",
    //   cell: (info) => formatAmount(info.getValue()),
    // }),

    // columnHelper.accessor("curr_code", {
    //   header: "Currency Code",
    //   cell: (info) => info.getValue() || "-",
    // }),

    // columnHelper.accessor("curr_name", {
    //   header: "Currency Name",
    //   cell: (info) => info.getValue() || "-",
    // }),

    // columnHelper.accessor("exch_rate", {
    //   header: "Exchange Rate",
    //   cell: (info) => Number(info.getValue() ?? 0).toFixed(4),
    // }),

    // columnHelper.accessor("narration", {
    //   header: "Narration",
    //   cell: (info) => (
    //     <span className="text-muted">
    //       {info.getValue() || "-"}
    //     </span>
    //   ),
    // }),

    // columnHelper.accessor("action_insight", {
    //   header: "Action Insight",
    //   cell: (info) => (
    //     <span className="text-muted">
    //       {info.getValue() || "-"}
    //     </span>
    //   ),
    // }),
  ],
  [],
);

// const filteredTransactions = useMemo(() => {
//   switch (activeTab) {
//     case "invoices":
//       return transactions.filter((item) =>
//         item.trans_type?.toUpperCase().includes("INVOICE")
//       );

//     case "creditNotes":
//       return transactions.filter((item) =>
//         item.trans_type?.toUpperCase().includes("CREDIT")
//       );

//     case "receipts":
//       return transactions.filter((item) =>
//         item.trans_type?.toUpperCase().includes("RECEIPT")
//       );

//     default:
//       return transactions;
//   }
// }, [transactions, activeTab]);
//   if (!summary) return null;

  return (
    <div className="bg-light p-3 border-top">
      {/* Summary cards */}
     <Row
  className="g-2 row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-6 mb-3"
  id="customer-ledger-widgets"
>
  {/* Total Invoiced */}
  <Col className="d-flex">
    <Card className="card-animate w-100 h-80 mb-0">
      <CardBody className="p-2 d-flex flex-column">
        <p className="font-medium mb-0">Total Invoiced</p>

        <h5 className="mt-2 ff-secondary fw-semibold text-secondary">
          KES{" "}
          {Number(summary?.total_invoiced ?? 0).toLocaleString("en-KE")}
        </h5>
      </CardBody>
    </Card>
  </Col>

  {/* Credit Notes */}
  <Col className="d-flex">
    <Card className="card-animate w-100 h-80 mb-0">
      <CardBody className="p-2 d-flex flex-column">
        <p className="font-medium mb-0">Credit Notes</p>

        <h5 className="mt-2 ff-secondary fw-semibold text-danger">
          KES{" "}
          {Number(summary?.total_credit_notes ?? 0).toLocaleString("en-KE")}
        </h5>
      </CardBody>
    </Card>
  </Col>

  {/* Net Invoiced */}
  <Col className="d-flex">
    <Card className="card-animate w-100 h-80 mb-0">
      <CardBody className="p-2 d-flex flex-column">
        <p className="font-medium mb-0">Net Invoiced</p>

        <h5 className="mt-2 ff-secondary fw-semibold text-info">
          KES{" "}
          {Number(summary?.net_invoiced ?? 0).toLocaleString("en-KE")}
        </h5>
      </CardBody>
    </Card>
  </Col>

  {/* Total Settled */}
  <Col className="d-flex">
    <Card className="card-animate w-100 h-80 mb-0">
      <CardBody className="p-2 d-flex flex-column">
        <p className="font-medium mb-0">Total Settled</p>

        <h5 className="mt-2 ff-secondary fw-semibold text-success">
          KES{" "}
          {Number(summary?.total_settled ?? 0).toLocaleString("en-KE")}
        </h5>
      </CardBody>
    </Card>
  </Col>

  {/* Current Balance */}
  <Col className="d-flex">
    <Card className="card-animate w-100 h-80 mb-0">
      <CardBody className="p-2 d-flex flex-column">
        <p className="font-medium mb-0">Current Balance</p>

        <h5 className="mt-2 ff-secondary fw-semibold text-caramel">
          KES{" "}
          {Number(summary?.current_balance ?? 0).toLocaleString("en-KE")}
        </h5>
      </CardBody>
    </Card>
  </Col>

  {/* Last Payment */}
  <Col className="d-flex">
    <Card className="card-animate w-100 h-80 mb-0">
      <CardBody className="p-2 d-flex flex-column">
        <p className="font-medium mb-0">Last Payment</p>

        <h5 className="mt-2 ff-secondary fw-semibold text-warning">
          {summary?.days_since_last_payment ?? 0}
           
        </h5>
      </CardBody>
    </Card>
  </Col>
</Row>

      {/* Transaction details */}
      <div className="d-flex justify-content-between align-items-center flex-wrap pb-1 gap-2">
  <div>
    <h5 className="card-title mb-1">
      Customer Ledger Transaction Details
    </h5>
    <p className="text-muted mb-0">
      Review customer invoices, credit notes, receipts and running balances
      to track account activity and outstanding amounts.
    </p>
  </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          {typeof error === "string" ? error : error.message}
        </div>
      )}
{/* <Nav tabs className="nav-tabs-custom mb-3">
  <NavItem>
    <NavLink
      className={activeTab === "all" ? "active" : ""}
      onClick={() => setActiveTab("all")}
    >
      All ({transactions.length})
    </NavLink>
  </NavItem>

  <NavItem>
    <NavLink
      className={activeTab === "invoices" ? "active" : ""}
      onClick={() => setActiveTab("invoices")}
    >
      Invoices (
      {transactions.filter((item) =>
        item.trans_type?.toUpperCase().includes("INVOICE")
      ).length}
      )
    </NavLink>
  </NavItem>

  <NavItem>
    <NavLink
      className={activeTab === "creditNotes" ? "active" : ""}
      onClick={() => setActiveTab("creditNotes")}
    >
      Credit Notes (
      {transactions.filter((item) =>
        item.trans_type?.toUpperCase().includes("CREDIT")
      ).length}
      )
    </NavLink>
  </NavItem>

  <NavItem>
    <NavLink
      className={activeTab === "receipts" ? "active" : ""}
      onClick={() => setActiveTab("receipts")}
    >
      Receipts (
      {transactions.filter((item) =>
        item.trans_type?.toUpperCase().includes("RECEIPT")
      ).length}
      )
    </NavLink>
  </NavItem>
</Nav> */}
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