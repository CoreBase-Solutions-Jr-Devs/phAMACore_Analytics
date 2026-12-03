import React, { useMemo } from "react";
import { Container, Row, Col, Spinner } from "reactstrap";
import { useParams } from "react-router-dom";
import BreadCrumb from "../../Components/Common/BreadCrumb";
import { resolveBranchName } from "../../helpers/branch_helper";

export default function DashboardRiskMonitor() {
    document.title = "Risk Monitor | phAMACore Analytics";

    const { branchId } = useParams();

    const branchCode =
        branchId && !Number.isNaN(Number(branchId)) ? Number(branchId) : null;
    const isBranchView = branchCode != null;

    const branchDisplayName = useMemo(() => {
        if (!isBranchView) return undefined;
        return resolveBranchName(branchCode) || `Branch ${branchCode}`;
    }, [isBranchView, branchCode]);

    return (
        <div className="page-content">
            <Container fluid>
                <BreadCrumb
                    title="Risk Monitor"
                    pageTitle="Dashboards"
                    subtitle={branchDisplayName}
                />

                <Row className="mb-3">
                    <Col>
                        <div className="d-flex flex-column justify-content-center align-items-center text-center py-5">
                            <Spinner color="primary" role="status" className="mb-3" />
                            <h5>Risk Monitor Page</h5>
                            <p className="text-muted mb-0">
                                Note: This page is under development and will be available soon.
                            </p>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
}
