import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { LoadingState } from "../components/QueryState";
import { AppLayout } from "../layouts/AppLayout";
import { AuthLayout } from "../layouts/AuthLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { PublicRoute } from "./PublicRoute";

const AccountsPage = lazy(() =>
  import("../pages/AccountsPage").then((module) => ({ default: module.AccountsPage }))
);
const AuditTrailsPage = lazy(() =>
  import("../pages/AuditTrailsPage").then((module) => ({ default: module.AuditTrailsPage }))
);
const BudgetForecastPage = lazy(() =>
  import("../pages/BudgetForecastPage").then((module) => ({
    default: module.BudgetForecastPage
  }))
);
const BudgetsPage = lazy(() =>
  import("../pages/BudgetsPage").then((module) => ({ default: module.BudgetsPage }))
);
const CategoriesPage = lazy(() =>
  import("../pages/CategoriesPage").then((module) => ({ default: module.CategoriesPage }))
);
const DashboardPage = lazy(() =>
  import("../pages/DashboardPage").then((module) => ({ default: module.DashboardPage }))
);
const ExpensesPage = lazy(() =>
  import("../pages/ExpensesPage").then((module) => ({ default: module.ExpensesPage }))
);
const ExpenseCalendarPage = lazy(() =>
  import("../pages/ExpenseCalendarPage").then((module) => ({
    default: module.ExpenseCalendarPage
  }))
);
const FinancialGoalsPage = lazy(() =>
  import("../pages/FinancialGoalsPage").then((module) => ({ default: module.FinancialGoalsPage }))
);
const ForgotPasswordPage = lazy(() =>
  import("../pages/ForgotPasswordPage").then((module) => ({
    default: module.ForgotPasswordPage
  }))
);
const LoginPage = lazy(() =>
  import("../pages/LoginPage").then((module) => ({ default: module.LoginPage }))
);
const MobileAuthPage = lazy(() =>
  import("../pages/MobileAuthPage").then((module) => ({ default: module.MobileAuthPage }))
);
const NotificationsPage = lazy(() =>
  import("../pages/NotificationsPage").then((module) => ({
    default: module.NotificationsPage
  }))
);
const ProfilePage = lazy(() =>
  import("../pages/ProfilePage").then((module) => ({ default: module.ProfilePage }))
);
const RecurringTransactionsPage = lazy(() =>
  import("../pages/RecurringTransactionsPage").then((module) => ({
    default: module.RecurringTransactionsPage
  }))
);
const RegisterPage = lazy(() =>
  import("../pages/RegisterPage").then((module) => ({ default: module.RegisterPage }))
);
const ReportsPage = lazy(() =>
  import("../pages/ReportsPage").then((module) => ({ default: module.ReportsPage }))
);
const ResetPasswordPage = lazy(() =>
  import("../pages/ResetPasswordPage").then((module) => ({
    default: module.ResetPasswordPage
  }))
);
const SettingsPage = lazy(() =>
  import("../pages/SettingsPage").then((module) => ({ default: module.SettingsPage }))
);
const TransfersPage = lazy(() =>
  import("../pages/TransfersPage").then((module) => ({ default: module.TransfersPage }))
);

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingState label="Loading page" />}>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/mobile-auth" element={<MobileAuthPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/budgets" element={<BudgetsPage />} />
            <Route path="/budgets/:budgetId" element={<BudgetsPage />} />
            <Route path="/budget-forecast" element={<BudgetForecastPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/expense-calendar" element={<ExpenseCalendarPage />} />
            <Route path="/audit-trails" element={<AuditTrailsPage />} />
            <Route path="/accounts" element={<AccountsPage />} />
            <Route path="/accounts/:accountId" element={<AccountsPage />} />
            <Route path="/transfers" element={<TransfersPage />} />
            <Route path="/financial-goals" element={<FinancialGoalsPage />} />
            <Route path="/financial-goals/:goalId" element={<FinancialGoalsPage />} />
            <Route path="/recurring-transactions" element={<RecurringTransactionsPage />} />
            <Route path="/recurring-transactions/:recurringId" element={<RecurringTransactionsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
