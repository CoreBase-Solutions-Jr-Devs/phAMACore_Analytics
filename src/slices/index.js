import { combineReducers } from "redux";

// Front
import LayoutReducer from "./layouts/reducer";

// Authentication
import LoginReducer from "./auth/login/reducer";
import AccountReducer from "./auth/register/reducer";
import ForgetPasswordReducer from "./auth/forgetpwd/reducer";
import ChangePasswordReducer from "./auth/changepassword/reducer";
import ResetPasswordReducer from "./auth/resetpassword/reducer";
import ProfileReducer from "./auth/profile/reducer";
import CustomerMemberAnalysisReducer from "./dashboardSales/CustomerMemberAnalysis/reducer"
import MarginAnalysisReducer from "./dashboardSales/MarginAnalysis/reducer"
import SalesTargetReducer from "./dashboardSales/SalesTarget/reducer"
//Calendar
import CalendarReducer from "./calendar/reducer";

// API Key
import APIKeyReducer from "./apiKey/reducer";

// Power BI
import SalesReducer from "./dashboardSales/reducer";

// Stock/Inventory
import StockInventoryReducer from "./dashboardStock/reducer";

 import PurchasesReducer from "./dashboardPurchase/reducer";

// Dashboard My Business
import DashboardMyBusinessReducer from "./dashboardMyBusiness/reducer";
import DashboardVATBreakdownReducer from "./dashboardVATBreakdown/reducer";
import SalesBreakdownReducer from "./dashboardSales/SalesBreakdown/reducer";
import CategoryPerformanceReducer from "./dashboardSales/CategoryPerformance/reducer";
import SupplierAgeingReducer from "./dashboardPurchase/SupplierAgeing/reducer";
import CategorySpendReducer from "./dashboardPurchase/CategorySpend/reducer";
import SalesSummaryReducer from "./dashboardSales/SalesSummary/reducer";
import SupplierOrderFillRateReducer from "./dashboardPurchase/SupplierOrderFillRate/reducer";
import SupplierReturnsReducer from "./dashboardPurchase/SupplierReturns/reducer";
import ConsolidatedLPOReviewReducer from "./dashboardPurchase/ConsolidatedLPOReview/reducer";
import BestPricePerSupplierReducer from "./dashboardPurchase/BestPriceSupplier/reducer"
import OverdueAccountsReducer from "./dashboardSales/SalesAgeing/reducer";

const rootReducer = combineReducers({
    Layout: LayoutReducer,
    Login: LoginReducer,
    Account: AccountReducer,
    forgotpwd: ForgetPasswordReducer,
    ChangePassword: ChangePasswordReducer,
    ResetPassword: ResetPasswordReducer,
    Profile: ProfileReducer,
    Calendar: CalendarReducer,
    APIKey: APIKeyReducer,
    sales: SalesReducer,
    Purchases: PurchasesReducer,
    StockInventory: StockInventoryReducer,
    DashboardMyBusiness: DashboardMyBusinessReducer,
    MyBusiness: DashboardMyBusinessReducer,
    DashboardVATBreakdown: DashboardVATBreakdownReducer,
    salesTarget:SalesTargetReducer,
    marginAnalysis:MarginAnalysisReducer,
    customerMemberAnalysis:CustomerMemberAnalysisReducer,
    salesBreakdown:SalesBreakdownReducer,
    categoryPerformance:CategoryPerformanceReducer,
    supplierAgeing:SupplierAgeingReducer,
    categorySpend: CategorySpendReducer,
    salesSummary: SalesSummaryReducer,
    supplierOrderFillRate: SupplierOrderFillRateReducer,
    supplierReturns: SupplierReturnsReducer,
    consolidatedLPOReview: ConsolidatedLPOReviewReducer,
    bestPricePerSupplier: BestPricePerSupplierReducer,
    overdueAccounts: OverdueAccountsReducer,
});

export default rootReducer;