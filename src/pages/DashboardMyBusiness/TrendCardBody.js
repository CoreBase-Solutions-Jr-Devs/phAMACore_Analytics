import React from "react";
import { Spinner } from "reactstrap";
import { getErrorMessage } from "../utils/errorHelper";

// Shared loading / error / empty states for trend cards.
const TrendCardBody = ({
    loading,
    error,
    empty,
    height = 350,
    loadingMessage = "Loading trend data...",
    emptyMessage = "No data for the selected period",
    errorTitle = "Unable to load data",
    children,
}) => {
    if (!loading && !error && !empty) return children;

    return (
        <div
            className={`d-flex flex-column justify-content-center align-items-center text-center px-3 ${
                error ? "text-danger" : "text-muted"
            }`}
            style={{ minHeight: height }}
        >
            {loading ? (
                <div className="d-flex align-items-center">
                    <Spinner size="sm" color="primary" className="me-2" />
                    <span>{loadingMessage}</span>
                </div>
            ) : error ? (
                <>
                    <i className="ri-error-warning-line fs-24 mb-2" />
                    <div className="fw-medium mb-1">{errorTitle}</div>
                    <small>{getErrorMessage(error)}</small>
                </>
            ) : (
                <>
                    <i className="ri-inbox-line fs-24 mb-2 opacity-75" />
                    <span>{emptyMessage}</span>
                </>
            )}
        </div>
    );
};

export const exportStamp = () => new Date().toLocaleDateString("en-GB").replace(/\//g, "-");

export const money = (value) =>
    Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default TrendCardBody;
