import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import FlagRoundedIcon from "@mui/icons-material/FlagRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import RepeatRoundedIcon from "@mui/icons-material/RepeatRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import TimelineRoundedIcon from "@mui/icons-material/TimelineRounded";
import type { ReactElement } from "react";

export type NavigationItem = {
  label: string;
  shortLabel?: string;
  path: string;
  icon: ReactElement;
  group: "Overview" | "Money" | "Planning" | "Insights";
  keywords?: string[];
};

export const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: <DashboardRoundedIcon />,
    group: "Overview",
    keywords: ["home", "summary", "overview"]
  },
  {
    label: "Notifications",
    path: "/notifications",
    icon: <NotificationsRoundedIcon />,
    group: "Overview",
    keywords: ["alerts", "warnings", "reminders"]
  },
  {
    label: "Transactions",
    shortLabel: "Activity",
    path: "/expenses",
    icon: <ReceiptLongRoundedIcon />,
    group: "Money",
    keywords: ["expenses", "income", "activity"]
  },
  {
    label: "Accounts",
    path: "/accounts",
    icon: <AccountBalanceWalletRoundedIcon />,
    group: "Money",
    keywords: ["wallet", "bank", "cash", "card"]
  },
  {
    label: "Transfers",
    path: "/transfers",
    icon: <SwapHorizRoundedIcon />,
    group: "Money",
    keywords: ["move money", "account transfer"]
  },
  {
    label: "Budgets",
    path: "/budgets",
    icon: <SavingsRoundedIcon />,
    group: "Planning",
    keywords: ["limits", "spending plan"]
  },
  {
    label: "Financial Goals",
    shortLabel: "Goals",
    path: "/financial-goals",
    icon: <FlagRoundedIcon />,
    group: "Planning",
    keywords: ["savings", "targets", "milestones"]
  },
  {
    label: "Budget Forecast",
    shortLabel: "Forecast",
    path: "/budget-forecast",
    icon: <TimelineRoundedIcon />,
    group: "Planning",
    keywords: ["future", "projection", "risk", "cash flow"]
  },
  {
    label: "Recurring Transactions",
    shortLabel: "Recurring",
    path: "/recurring-transactions",
    icon: <RepeatRoundedIcon />,
    group: "Planning",
    keywords: ["subscriptions", "scheduled", "repeat"]
  },
  {
    label: "Categories",
    path: "/categories",
    icon: <CategoryRoundedIcon />,
    group: "Planning",
    keywords: ["labels", "groups"]
  },
  {
    label: "Reports",
    path: "/reports",
    icon: <AssessmentRoundedIcon />,
    group: "Insights",
    keywords: ["analytics", "charts", "trends"]
  },
  {
    label: "Expense Calendar",
    shortLabel: "Calendar",
    path: "/expense-calendar",
    icon: <CalendarMonthRoundedIcon />,
    group: "Insights",
    keywords: ["daily expenses", "dates", "transactions"]
  },
  {
    label: "Audit Trail",
    shortLabel: "Audit",
    path: "/audit-trails",
    icon: <HistoryRoundedIcon />,
    group: "Insights",
    keywords: ["activity", "history", "security", "logs"]
  },
  {
    label: "Profile",
    path: "/profile",
    icon: <PersonRoundedIcon />,
    group: "Insights",
    keywords: ["account", "user", "avatar", "photo"]
  },
  {
    label: "Settings",
    path: "/settings",
    icon: <SettingsRoundedIcon />,
    group: "Insights",
    keywords: ["currency", "preferences", "configuration"]
  }
];

export const mobilePrimaryItems = navigationItems.filter((item) =>
  ["/dashboard", "/expenses", "/budgets", "/reports"].includes(item.path)
);

export function getNavigationItem(pathname: string) {
  return navigationItems.find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`)
  );
}
