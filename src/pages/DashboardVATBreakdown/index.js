import React from "react";
import { Container, Card, CardBody, Spinner } from "reactstrap";
import BreadCrumb from "../../Components/Common/BreadCrumb";
import VATBreakdown from "../DashboardMyBusiness/VATBreakdown";

export default function DashboardVATBreakdown() {
  document.title = "VAT Breakdown | phAMACore Analytics";

  return (
    <div className="page-content">
      <Container fluid>
        <BreadCrumb title="VAT Breakdown" pageTitle="Dashboards" />
        <Card>
          <CardBody
            style={{ minHeight: "60vh" }}
          >
            <VATBreakdown />
          </CardBody>
        </Card>
      </Container>
    </div>
  );
}
