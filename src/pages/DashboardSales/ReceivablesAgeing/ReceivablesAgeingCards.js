import React from "react";
import { Card, CardBody, CardHeader, Row, Col, Badge } from "reactstrap";
import { exportToExcel } from "../../../helpers/export_helper";
import CardExportButtons from "../../../Components/Common/CardExportButtons";

const ReceivableAgeingCards = ({
  // kpiOverdueAccounts = [],
  topDebtors = [],
  // formatAmount,
  currentReceivables,
  overdue1To30,
  overdue31To60,
  overdue61To90,
  overdue91To120,
  overdue120Plus,
  error,
  loading,
}) => {
  const formatAmount = (value) =>
    Number(value ?? 0).toLocaleString("en-KE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const handleExportExcel = () => {
    const rows = [
      {
        Category: "Aging Summary",
        "Item / Customer": "Current (0–30 days)",
        "Amount (KES)": Number(currentReceivables ?? 0),
      },
      {
        Category: "Aging Summary",
        "Item / Customer": "31–60 days",
        "Amount (KES)": Number(overdue31To60 ?? 0),
      },
      {
        Category: "Aging Summary",
        "Item / Customer": "61–90 days",
        "Amount (KES)": Number(overdue61To90 ?? 0),
      },
      {
        Category: "Aging Summary",
        "Item / Customer": "91–120 days",
        "Amount (KES)": Number(overdue91To120 ?? 0),
      },
      {
        Category: "Aging Summary",
        "Item / Customer": "120+ days",
        "Amount (KES)": Number(overdue120Plus ?? 0),
      },
      ...(topDebtors ?? []).map((debtor) => ({
        Category: "Top Debtor",
        "Item / Customer": debtor.name || "",
        "Amount (KES)": Number(debtor.amount ?? 0),
      })),
    ];

    const todayStr = new Date().toLocaleDateString("en-GB").replace(/\//g, "-");

    exportToExcel(rows, `Receivables_Ageing_Sales_${todayStr}`);
  };

  return (
    <React.Fragment>
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary mb-3" role="status"></div>
        </div>
      ) : error ? (
        <div className="text-center py-5">
          <h6 className="text-danger mb-2">{error} </h6>
        </div>
      ) : (
        <>
          <Row
            className="g-2 mb-2 row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5"
            id="receivables-ageing-widgets"
          >
            <Col className="d-flex">
              <Card className="card-animate h-80 w-100">
                <CardBody className="p-2 d-flex flex-column">
                  <div>
                    <p className="font-medium mb-0">Current</p>
                    <h6 className="mt-2 ff-secondary fw-medium text-muted">
                      Coming Soon
                    </h6>
                  </div>
                  <div className="mt-auto">
                    <Badge className="bg-caramel-subtle text-caramel" pill>
                      Under Development
                    </Badge>
                  </div>
                </CardBody>
              </Card>
            </Col>

            <Col className="d-flex">
              <Card className="card-animate h-80 w-100">
                <CardBody className="p-2 d-flex flex-column">
                  <div>
                    <p className="font-medium mb-0">31–60 Days</p>
                    <h6 className="mt-2 ff-secondary fw-medium text-muted">
                      Coming Soon
                    </h6>
                  </div>
                  <div className="mt-auto">
                    <Badge className="bg-caramel-subtle text-caramel" pill>
                      Under Development
                    </Badge>
                  </div>
                </CardBody>
              </Card>
            </Col>

            <Col className="d-flex">
              <Card className="card-animate h-80 w-100">
                <CardBody className="p-2 d-flex flex-column">
                  <div>
                    <p className="font-medium mb-0">61–90 Days</p>
                    <h6 className="mt-2 ff-secondary fw-medium text-muted">
                      Coming Soon
                    </h6>
                  </div>
                  <div className="mt-auto">
                    <Badge className="bg-caramel-subtle text-caramel" pill>
                      Under Development
                    </Badge>
                  </div>
                </CardBody>
              </Card>
            </Col>

            <Col className="d-flex">
              <Card className="card-animate h-80 w-100">
                <CardBody className="p-2 d-flex flex-column">
                  <div>
                    <p className="font-medium mb-0">91–120 Days</p>
                    <h6 className="mt-2 ff-secondary fw-medium text-muted">
                      Coming Soon
                    </h6>
                  </div>
                  <div className="mt-auto">
                    <Badge className="bg-caramel-subtle text-caramel" pill>
                      Under Development
                    </Badge>
                  </div>
                </CardBody>
              </Card>
            </Col>

            <Col className="d-flex">
              <Card className="card-animate h-80 w-100">
                <CardBody className="p-2 d-flex flex-column">
                  <div>
                    <p className="font-medium mb-0 ">120+ Days</p>
                    <h6 className="mt-2 ff-secondary fw-medium text-muted">
                      Coming Soon
                    </h6>
                  </div>
                  <div className="mt-auto">
                    <Badge className="bg-caramel-subtle text-caramel" pill>
                      Under Development
                    </Badge>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
          {/* 
              <div>
                <ReceivablesAgeingTable
                  data={kpiOverdueAccounts}
                  loading={loading}
                  error={error}
                />
              </div> */}
        </>
      )}
    </React.Fragment>
  );
};

export default ReceivableAgeingCards;
