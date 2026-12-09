import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import ReactApexChart from 'react-apexcharts';
import { Spinner } from 'reactstrap';
import { getPeriodDays, transformStockVsMovement, transformStockVsSalesVelocity } from './util/chartTransforms';
import { getErrorMessage } from '../../../utils/errorHelper';

const BarChartThree = ({
    height = 420,
    categories: propCategories,
    stock: propStock,
    sales: propSales,
    onBranchSelect,
}) => {
    const {
        stockVsMovement = [],
        totalStockValueByBranch = [],
        kpiSalesTransactions = [],
        kpiSalesPeriodDays = 1,
        loadingStockVsMovement,
        loadingTotalStockValueByBranch,
        loadingKPISalesTransactions,
        errorStockVsMovement,
        errorTotalStockValueByBranch,
        errorKPISalesTransactions,
        filters = {},
        appliedFilters,
    } = useSelector((state) => state.StockInventory ?? {});

    const activeFilters = appliedFilters || filters;

    const periodDays = useMemo(() => {
        if (kpiSalesPeriodDays && kpiSalesPeriodDays > 1) {
            return kpiSalesPeriodDays;
        }
        if (activeFilters?.startDate && activeFilters?.endDate) {
            return getPeriodDays(activeFilters.startDate, activeFilters.endDate);
        }
        return 1;
    }, [kpiSalesPeriodDays, activeFilters?.startDate, activeFilters?.endDate]);

    const chartData = useMemo(() => {
        // If caller explicitly passed props, respect them (e.g. storybook / tests / overrides)
        if (propCategories && propStock && propSales) {
            return {
                categories: propCategories,
                stock: propStock,
                sales: propSales,
                rawStock: [],
                rawDailySales: [],
                daysCover: [],
            };
        }

        if (Array.isArray(stockVsMovement) && stockVsMovement.length > 0) {
            return transformStockVsMovement(stockVsMovement);
        }

        if (!totalStockValueByBranch.length && !kpiSalesTransactions.length) {
            return {
                categories: [],
                stock: [],
                sales: [],
                rawStock: [],
                rawDailySales: [],
                daysCover: [],
            };
        }

        return transformStockVsSalesVelocity(totalStockValueByBranch, kpiSalesTransactions, periodDays);
    }, [propCategories, propStock, propSales, stockVsMovement, totalStockValueByBranch, kpiSalesTransactions, periodDays]);

    const series = useMemo(() => [
        {
            name: "Stock Value (KES M)",
            type: "column",
            data: chartData.stock,
        },
        {
            name: "Daily Cost of Sales (KES M)",
            type: "line",
            data: chartData.sales,
        },
    ], [chartData.stock, chartData.sales]);

    const options = useMemo(() => ({
        chart: {
            height,
            stacked: false,
            toolbar: {
                show: false,
            },
            events: onBranchSelect
                ? {
                      dataPointSelection: (_event, _chartContext, config) => {
                          const idx = config?.dataPointIndex;
                          if (idx !== undefined && idx >= 0 && chartData.categories?.[idx]) {
                              onBranchSelect({
                                  branchId: chartData.branchIds?.[idx],
                                  branchName: chartData.categories[idx],
                              });
                          }
                      },
                  }
                : undefined,
        },

        colors: ["#405189", "#0ab39c"],

        stroke: {
            width: [0, 3],
            curve: "smooth",
        },

        plotOptions: {
            bar: {
                columnWidth: "45%",
                borderRadius: 4,
            },
        },

        fill: {
            opacity: [0.85, 1],
        },

        dataLabels: {
            enabled: false,
        },

        xaxis: {
            categories: chartData.categories,
            labels: {
                rotate: -45,
                rotateAlways: chartData.categories.length > 5,
                style: {
                    fontSize: "11px",
                },
            },
            axisBorder: {
                show: false,
            },
            axisTicks: {
                show: false,
            },
        },

        yaxis: [
            {
                title: {
                    text: "Stock Value (KES M)",
                    style: {
                        color: "#405189",
                        fontWeight: 600,
                    },
                },
                labels: {
                    formatter: (val) => {
                        if (val == null) return "";
                        const numVal = Number(val);
                        if (numVal === 0) return "0";
                        if (numVal >= 0.1) return `${numVal.toFixed(1)}M`;
                        if (numVal >= 0.01) return `${numVal.toFixed(2)}M`;
                        if (numVal >= 0.001) return `${numVal.toFixed(3)}M`;
                        return `${numVal.toFixed(4)}M`;
                    },
                },
            },
            {
                opposite: true,
                title: {
                    text: "Daily Cost of Sales (KES M)",
                    style: {
                        color: "#0ab39c",
                        fontWeight: 600,
                    },
                },
                labels: {
                    formatter: (val) => {
                        if (val == null) return "";
                        const numVal = Number(val);
                        if (numVal === 0) return "0";
                        if (numVal >= 0.01) return `${numVal.toFixed(2)}M`;
                        if (numVal >= 0.001) return `${numVal.toFixed(3)}M`;
                        return `${numVal.toFixed(4)}M`;
                    },
                },
            },
        ],

        legend: {
            position: "top",
            horizontalAlign: "right",
        },

        tooltip: {
            shared: true,
            intersect: false,
            y: {
                formatter: (val, opts) => {
                    if (val === undefined || val === null) return "";
                    const dataIndex = opts?.dataPointIndex;
                    const seriesIndex = opts?.seriesIndex;

                    if (seriesIndex === 0) {
                        const raw = chartData.rawStock?.[dataIndex];
                        const pieces = chartData.totalStockPieces?.[dataIndex];
                        const skus = chartData.stockedSkus?.[dataIndex];
                        const status = chartData.stockHealthStatus?.[dataIndex];
                        const extra = [
                            pieces !== undefined ? `${Number(pieces).toLocaleString()} pcs` : null,
                            skus !== undefined ? `${Number(skus).toLocaleString()} SKUs` : null,
                            status || null,
                        ].filter(Boolean).join(" · ");

                        if (raw !== undefined) {
                            let formattedVal = Number(val).toFixed(2);
                            if (Number(val) > 0 && Number(val) < 0.01) {
                                formattedVal = Number(val) < 0.0001 ? Number(val).toFixed(6) : Number(val).toFixed(4);
                            }
                            return `KES ${raw.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })} (${formattedVal}M)${extra ? ` [${extra}]` : ""}`;
                        }
                        return `${Number(val).toFixed(2)}M`;
                    }

                    if (seriesIndex === 1) {
                        const raw = chartData.rawDailySales?.[dataIndex];
                        const days = chartData.daysCover?.[dataIndex];
                        const months = chartData.stockCoverMonths?.[dataIndex];
                        const monthly = chartData.monthlyConsumption?.[dataIndex];
                        const monthlyInfo = monthly !== undefined
                            ? ` · KES ${Math.round(monthly).toLocaleString()} / 30d COGS`
                            : "";
                        const coverLabel = days !== undefined
                            ? days >= 9999
                                ? "No recent sales (999+ days)"
                                : months !== undefined && months < 999
                                ? `${days}d (${months} mo cover)`
                                : days > 365
                                ? ">1 year cover"
                                : `${days} days cover`
                            : "";
                        const coverInfo = coverLabel ? `${monthlyInfo} [${coverLabel}]` : monthlyInfo;

                        if (raw !== undefined) {
                            let formattedVal = Number(val).toFixed(2);
                            if (Number(val) > 0 && Number(val) < 0.01) {
                                formattedVal = Number(val) < 0.0001 ? Number(val).toFixed(6) : Number(val).toFixed(4);
                            }
                            return `KES ${raw.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}/day (${formattedVal}M)${coverInfo}`;
                        }
                        return `${val}M${coverInfo}`;
                    }

                    return val?.toString() ?? "";
                },
            },
        },

        grid: {
            borderColor: "rgba(0,0,0,0.08)",
        },
    }), [
        height,
        onBranchSelect,
        chartData.categories,
        chartData.branchIds,
        chartData.rawStock,
        chartData.rawDailySales,
        chartData.monthlyConsumption,
        chartData.daysCover,
        chartData.stockCoverMonths,
        chartData.totalStockPieces,
        chartData.stockedSkus,
        chartData.stockHealthStatus,
    ]);

    const isLoading = loadingStockVsMovement || loadingTotalStockValueByBranch || loadingKPISalesTransactions;

    if (isLoading && !chartData.categories.length) {
        return (
            <div
                className="d-flex flex-column justify-content-center align-items-center py-5 my-3"
                style={{ height: `${height}px` }}
            >
                <Spinner color="primary" className="mb-3"> Loading... </Spinner>
                <div className="text-muted fw-semibold">Loading stock vs cost of sales coverage...</div>
            </div>
        );
    }

    const chartError =
        errorStockVsMovement ||
        errorTotalStockValueByBranch ||
        errorKPISalesTransactions ||
        null;

    if (chartError && !chartData.categories.length) {
        return (
            <div
                className="d-flex flex-column justify-content-center align-items-center py-5 my-3 text-center text-danger px-3"
                style={{ height: `${height}px` }}
            >
                <i className="ri-error-warning-line display-4 mb-2"></i>
                <div className="fw-medium mb-1">Failed to load stock vs cost of sales coverage</div>
                <small>{getErrorMessage(chartError)}</small>
            </div>
        );
    }

    if (!chartData.categories.length) {
        return (
            <div
                className="d-flex flex-column justify-content-center align-items-center py-5 my-3 text-center"
                style={{ height: `${height}px` }}
            >
                <i className="ri-bar-chart-line text-muted display-4 mb-2"></i>
                <div className="text-muted fw-medium">No stock vs cost of sales coverage data available</div>
                <small className="text-muted">No branch stock or movement recorded for the selected period.</small>
            </div>
        );
    }

    return (
        <ReactApexChart
            dir="ltr"
            className="apex-charts"
            options={options}
            series={series}
            type="line"
            height={height}
        />
    );
};

export default BarChartThree;