import React, { useMemo } from "react";
import CountUp from "react-countup";
import FeatherIcon from "feather-icons-react";
import { Card, CardBody, Col, Row } from "reactstrap";
import { useSelector } from "react-redux";
import { computeKPIs, countClassA, getKPIMeta, getLookbackDays, IMBALANCE_TOP_N } from "../utils/StockInventoryUtils";
import { getErrorMessage } from "../utils/errorHelper";


const KPI_ICON_MAP = {
    // 1: { icon: "package", color: "primary" }, // Total SKUs
    // 2: { icon: "ksh", color: "success" }, // Total Stock Value
    3: { icon: "alert-triangle", color: "warning" }, // Below Reorder Level
    4: { icon: "x-circle", color: "danger" }, // Out of Stock
    5: { icon: "clock", color: "danger" }, // Near Expiry
    6: { icon: "trending-down", color: "warning" }, // Slow Movers
    7: { icon: "layers", color: "warning" }, // Overstocked
    8: { icon: "git-branch", color: "info" }, // Branch Imbalances
};

const WidgetsOne = () => {

    const {
        batchExpiryNeo = [], stockHealth = [], criticalStockouts = [], slowMovingStock = [], imbalances = [], branches = [], filters = {}, appliedFilters,
        loadingBatchExpiryNeo, loadingStockHealth, loadingCriticalStockouts, loadingSlowMovingStock, loadingImbalances,
        errorStockHealth, errorCriticalStockouts, errorBatchExpiryNeo, errorSlowMovingStock, errorImbalances,
    } = useSelector((state) => state.StockInventory ?? {});

    const activeFilters = appliedFilters || filters;
    const lookbackDays = getLookbackDays(activeFilters.startDate, activeFilters.endDate);

    // Argument order must match computeKPIs(batchExpiryRows, stockHealth, imbalances,
    // expiryOptions, slowMovingStock, criticalStockouts).
    const kpis = useMemo(
        () =>
            computeKPIs(
                batchExpiryNeo,
                stockHealth,
                imbalances,
                {
                    branchCode: activeFilters.branch,
                    branches,
                    asOfDate: activeFilters.endDate,
                },
                slowMovingStock,
                criticalStockouts,
            ),
        [batchExpiryNeo, stockHealth, imbalances, activeFilters.branch, branches, activeFilters.endDate, slowMovingStock, criticalStockouts]
    );

    const classAAtRisk = useMemo(() => countClassA(criticalStockouts), [criticalStockouts]);

    const meta = useMemo(
        () => getKPIMeta({
            lookbackDays,
            imbalanceCapped: IMBALANCE_TOP_N > 0 && imbalances.length >= IMBALANCE_TOP_N,
            classAAtRisk,
        }),
        [lookbackDays, imbalances.length, classAAtRisk]
    );

    // Each card waits only for the call that feeds it
    const loadingById = { 4: loadingCriticalStockouts, 5: loadingBatchExpiryNeo, 6: loadingSlowMovingStock, 8: loadingImbalances };
    const errorById = {
        3: errorStockHealth,
        4: errorCriticalStockouts,
        5: errorBatchExpiryNeo,
        6: errorSlowMovingStock,
        7: errorStockHealth,
        8: errorImbalances,
    };
    const errorStock =
        errorStockHealth ||
        errorCriticalStockouts ||
        errorBatchExpiryNeo ||
        errorSlowMovingStock ||
        errorImbalances ||
        null;

    return (
        <React.Fragment>
            <Row className="g-2 mb-2" id="stock-kpi-widgets">
                {meta.map((widget) => {
                    const { icon, color } =
                        KPI_ICON_MAP[widget.id] ?? { icon: "activity", color: "primary" };

                    const cardError = errorById[widget.id] ?? null;

                    return (
                        <Col xl={2} lg={4} md={4} sm={6} xs={12} key={widget.id} className="d-flex">
                            <Card className="card-animate w-100 mb-0">
                                <CardBody className="p-2 d-flex flex-column justify-content-between">
                                    <div>
                                        <p className="font-medium mb-0 text-truncate">{widget.label}</p>

                                        <h2 className={`mt-2 ff-secondary fw-semibold text-${cardError ? "danger" : color}`}>
                                            {(loadingById[widget.id] ?? loadingStockHealth) ? (
                                                <span className="placeholder-glow">
                                                    <span className="placeholder col-6 rounded" />
                                                </span>
                                            ) : cardError ? (
                                                <span className="fs-13 fw-medium d-inline-flex align-items-center gap-1" title={getErrorMessage(cardError)}>
                                                    <i className="ri-error-warning-line" />
                                                    Error loading
                                                </span>
                                            ) : (
                                                <CountUp
                                                    start={0}
                                                    end={kpis[widget.id] ?? 0}
                                                    prefix={widget.prefix ?? ""}
                                                    suffix={widget.suffix ?? ""}
                                                    separator={widget.separator ?? ","}
                                                    decimals={widget.decimals ?? 0}
                                                    duration={2}
                                                />
                                            )}
                                        </h2>
                                    </div>

                                    <p
                                        className={`mb-0 small text-truncate ${cardError ? "text-danger" : "text-muted"}`}
                                        title={cardError ? getErrorMessage(cardError) : widget.subtitle}
                                    >
                                        {cardError ? getErrorMessage(cardError) : (widget.subtitle ?? "\u00A0")}
                                    </p>
                                </CardBody>
                            </Card>
                        </Col>
                    );
                })}
            </Row>

            {errorStock && (
                <div className="alert alert-danger mt-2 d-flex align-items-center gap-2" role="alert">
                    <i className="ri-error-warning-line fs-18" />
                    <span>{getErrorMessage(errorStock, "Failed to load inventory data.")}</span>
                </div>
            )}
        </React.Fragment>
    );
};

export default WidgetsOne;