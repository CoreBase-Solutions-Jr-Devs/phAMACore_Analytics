import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const Navdata = () => {
  const history = useNavigate();
  const branch = "default-branch";
  const filters = { branch: "default-branch" };

  const salesBranch = useSelector((state) => state.sales?.filters?.branch);

  const purchasesBranch = useSelector(
    (state) => state.Purchases?.filters?.branch,
  );

  // const activeSalesBranch = salesBranch || getActiveBranch('sales');
  // const activePurchaseBranch = purchaseBranch || getActiveBranch('purchase');

  // States
  const [isDashboard, setIsDashboard] = useState(false);
  const [isSales, setIsSales] = useState(false);
  const [isStock, setIsStock] = useState(false);
  const [isBranchAnalysis, setIsBranchAnalysis] = useState(false);
  const [isPurchases, setIsPurchases] = useState(false);
  const [isMyBusiness, setIsMyBusiness] = useState(false);
  const [isVatBreakdown, setIsVatBreakdown] = useState(false);
  const [isRiskMonitor, setIsRiskMonitor] = useState(false);
  const [iscurrentState, setIscurrentState] = useState("Dashboard");

  // Fixed DOM manipulation safety checks
  function updateIconSidebar(e) {
    if (e && e.target && e.target.getAttribute("subitems")) {
      const ul = document.getElementById("two-column-menu");
      if (ul) {
        const iconItems = ul.querySelectorAll(".nav-icon.active");
        let activeIconItems = [...iconItems];
        activeIconItems.forEach((item) => {
          item.classList.remove("active");
          var id = item.getAttribute("subitems");
          if (document.getElementById(id)) {
            document.getElementById(id).classList.remove("show");
          }
        });
      }
    }
  }

  // Sync state visibility safely
  useEffect(() => {
    document.body.classList.remove("twocolumn-panel");

    if (iscurrentState !== "Sales") setIsSales(false);
    if (iscurrentState !== "Dashboard") setIsDashboard(false);
    if (iscurrentState !== "Purchases") setIsPurchases(false);
    if (iscurrentState !== "Stock") setIsStock(false);
    if (iscurrentState !== "Branch-Analysis") setIsBranchAnalysis(false);
    if (iscurrentState !== "MyBusiness") setIsMyBusiness(false);
    if (iscurrentState !== "VatBreakdown") setIsVatBreakdown(false);
    if (iscurrentState !== "RiskMonitor") setIsRiskMonitor(false);
  }, [iscurrentState]);

  const menuItems = [
    {
      id: "my business",
      label: "My Business",
      icon: "ri-home-4-line",
      link: "/dashboard",
      stateVariables: isMyBusiness,
      click: function (e) {
        e.preventDefault();
        setIsMyBusiness(!isMyBusiness); // Fixed bug here
        setIscurrentState("MyBusiness");
        updateIconSidebar(e);
      },
    },
    {
      id: "sales",
      label: "Sales",
      icon: "ri-bar-chart-fill",
      link: "/#",
      stateVariables: isSales,
      click: function (e) {
        e.preventDefault();
        setIsSales(!isSales);
        setIscurrentState("Sales");
        updateIconSidebar(e);
      },
      subItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: "ri-dashboard-2-line",
          link: "/dashboard-sales",
          parentId: "sales",
        },
               {
          id: "Customer-invoice-Ageing",
          label: "Receivables Ageing",
          icon: "ri-calendar-2-line",
          link: `/dashboard-sales/Receivables-Ageing`,
          parentId: "sales",
        },
        // { id: 'branchview', label: 'BranchView',  link: `/dashboard-sales/branch/${salesBranch}`, parentId: 'sales' },
        {
          id: "Sales-Breakdown",
          label: "Sales Breakdown",
          icon: "ri-pie-chart-2-line",
          link: "/dashboard-sales/Sales-Breakdown",
          parentId: "sales",
        },
        // {
        //   id: "sales-target",
        //   label: "Sales Target",
        //   link: "/dashboard-sales/Sales-Target",
        //   parentId: "sales",
        // },
        {
          id: "margin-analysis",
          label: "Margin Analysis",
          icon: "ri-percent-line",
          link: "/dashboard-sales/Margin-Analysis",
          parentId: "sales",
        },
        {
          id: "Customer-Member-analysis",
          label: " Customer Analysis",
          icon: "ri-group-line",
          link: "/dashboard-sales/Customer-Member-Analysis",
          parentId: "sales",
        },
        {
          id: "Performance-Summary",
          label: "Performance Summary",
          icon: "ri-award-line",
          link: "/dashboard-sales/Performance-Summary",
          parentId: "sales",
        },
        {
          id: "Category-Performance",
          label: "Category Performance",
          icon: "ri-price-tag-3-line",
          link: "/dashboard-sales/Category-Performance",
          parentId: "sales",
        },
        {
          id: "Sales-Summary",
          label: "Sales Summary",
          icon: "ri-file-list-3-line",
          link: `/dashboard-sales/Sales-Summary`,
          parentId: "sales",
        },
    
      ],
    },
    {
      id: "stock",
      label: "Inventory / Stock",
      icon: "ri-box-3-line",
      link: "/#",
      stateVariables: isStock,
      click: function (e) {
        e.preventDefault();
        setIsStock(!isStock);
        setIscurrentState("Stock");
        updateIconSidebar(e);
      },
      subItems: [
        {
          id: "dashboard-stock",
          label: "Dashboard",
          icon: "ri-dashboard-2-line",
          link: "/dashboard-stock",
          parentId: "stock",
        },
        {
          id: "critical-stock-levels",
          label: "Critical Stock Levels",
          icon: "ri-alarm-warning-line",
          link: "/dashboard-stock/Critical-Stock-Levels",
          parentId: "stock",
        },
        {
          id: "expiry-watch",
          label: "Expiry Watch",
          icon: "ri-timer-flash-line",
          link: "/dashboard-stock/Expiry-Watch",
          parentId: "stock",
        },
        {
          id: "slow-moving-stock",
          label: "Slow Moving Stock",
          icon: "ri-zzz-line",
          link: "/dashboard-stock/Slow-Moving-Stock",
          parentId: "stock",
        },
      ],
    },
    {
      id: "branch-analysis",
      label: "Branch Analysis",
      icon: "ri-git-branch-line",
      link: "/#",
      stateVariables: isBranchAnalysis,
      click: function (e) {
        e.preventDefault();
        setIsBranchAnalysis(!isBranchAnalysis);
        setIscurrentState("Branch-Analysis");
        updateIconSidebar(e);
      },
      subItems: [
        {
          id: "inter-branch-imbalances",
          label: "Inter-Branch Imbalances",
          icon: "ri-scales-3-line",
          link: "/branch-analysis/Inter-Branch-Imbalances",
          parentId: "branch-analysis",
        },
        {
          id: "sell-through-analysis",
          label: "Sell-Through Analysis",
          icon: "ri-timer-line",
          link: "/branch-analysis/Sell-Through-Analysis",
          parentId: "branch-analysis",
        },
        {
          id: "branch-order-fill-rate",
          label: "Branch Order Fill Rate",
          icon: "ri-bar-chart-grouped-line",
          link: "/branch-analysis/Branch-Order-Fill-Rate",
          parentId: "branch-analysis",
        },
        {
          id: "branch-transfers",
          label: "Branch Transfers",
          icon: "ri-route-line",
          link: "/branch-analysis/Branch-Transfers",
          parentId: "branch-analysis",
        },
      ],
    },
    {
      id: "purchases",
      label: "Purchases",
      icon: "ri-todo-line",
      link: "/#",
      stateVariables: isPurchases,
      click: function (e) {
        e.preventDefault();
        setIsPurchases(!isPurchases);
        setIscurrentState("Purchases");
        updateIconSidebar(e);
      },
      subItems: [
        {
          id: "dashboard-purchases",
          label: "Dashboard",
          icon: "ri-dashboard-2-line",
          link: "/dashboard-purchases",
          parentId: "purchases",
        },
        {
          id: "Supplier-Invoice-Ageing",
          label: "Supplier Ageing",
          icon: "ri-hourglass-line",
          link: `/dashboard-purchases/Supplier-Ageing`,
          parentId: "purchases",
        },
        {
          id: "Category-Spend",
          label: "Category Spend",
          icon: "ri-wallet-3-line",
          link: `/dashboard-purchases/Category-Spend`,
          parentId: "purchases",
        },
        {
          id: "Supplier-Order-Fill-Rate",
          label: "Supplier Order Fill Rate",
          icon: "ri-check-double-line",
          link: `/dashboard-purchases/Supplier-Order-Fill-Rate`,
          parentId: "purchases",
        },
        {
          id: "Supplier-Returns",
          label: "Supplier Returns",
          icon: "ri-arrow-go-back-line",
          link: `/dashboard-purchases/Supplier-Returns`,
          parentId: "purchases",
        },
            {
          id: "Consolidated-LPO-Review",
          label: "Consolidated Review",
          icon: "ri-survey-line",
          link: `/dashboard-purchases/Consolidated-LPO-Review`,
          parentId: "purchases",
        },
        {
          id: "Best-Price-Per-Supplier",
          label: "Best Price Supplier",
          icon: "ri-price-tag-3-line",
          link: `/dashboard-purchases/Best-Price-Supplier`,
          parentId: "purchases",
        },
      ],
    },
    {
      id: "vatBreakdown",
      label: "VAT Breakdown",
      icon: "ri-file-list-3-line",
      link: "/dashboard-vat-breakdown",
      stateVariables: isVatBreakdown,
      click: function (e) {
        e.preventDefault();
        setIsVatBreakdown(!isVatBreakdown);
        setIscurrentState("VatBreakdown");
        updateIconSidebar(e);
      }
    },
    // {
    //   id: "riskMonitor",
    //   label: "Risk Monitor",
    //   icon: "ri-shield-cross-line",
    //   link: "/dashboard-risk-monitor",
    //   stateVariables: isRiskMonitor,
    //   click: function (e) {
    //     e.preventDefault();
    //     setIsRiskMonitor(!isRiskMonitor);
    //     setIscurrentState("RiskMonitor");
    //     updateIconSidebar(e);
    //   }
    // },
  ];

  return <React.Fragment>{menuItems}</React.Fragment>;
};

export default Navdata;
