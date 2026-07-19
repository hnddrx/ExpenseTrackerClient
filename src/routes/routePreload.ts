const routeLoaders: Record<string, () => Promise<unknown>> = {
  "/dashboard": () => import("../pages/DashboardPage"),
  "/notifications": () => import("../pages/NotificationsPage"),
  "/expenses": () => import("../pages/ExpensesPage"),
  "/categories": () => import("../pages/CategoriesPage"),
  "/budgets": () => import("../pages/BudgetsPage"),
  "/budget-forecast": () => import("../pages/BudgetForecastPage"),
  "/reports": () => import("../pages/ReportsPage"),
  "/expense-calendar": () => import("../pages/ExpenseCalendarPage"),
  "/audit-trails": () => import("../pages/AuditTrailsPage"),
  "/accounts": () => import("../pages/AccountsPage"),
  "/transfers": () => import("../pages/TransfersPage"),
  "/financial-goals": () => import("../pages/FinancialGoalsPage"),
  "/recurring-transactions": () => import("../pages/RecurringTransactionsPage"),
  "/profile": () => import("../pages/ProfilePage"),
  "/settings": () => import("../pages/SettingsPage")
};

export function preloadRoute(path: string) {
  const route = Object.keys(routeLoaders).find(
    (candidate) => path === candidate || path.startsWith(`${candidate}/`)
  );

  if (route) {
    void routeLoaders[route]();
  }
}
