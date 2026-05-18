import { LayoutDashboard } from "lucide-react";

export const ICON_SIZES = {
  default: 20,
  small: 18,
};

export interface NavItem {
  key: string;
  title: string;
  icon: React.ReactNode | JSX.Element;
  subTitle: string;
  type?: "parent" | "child" | "link";
  path?: string;
  children?: NavItem[];
  loader?: boolean | null;
  isOpen?: boolean;
  isActive?: boolean;
  isVisible?: boolean;
  isDisabled?: boolean;
  isExternal?: boolean;
  permissions?: string[];
  requiresStaff?: boolean;
  requiresAdmin?: boolean;
  showDivider?: boolean;
}

export const DEFAULT_NAV_ITEMS: NavItem[] = [
  {
    key: "BudgetManagement",
    type: "parent",
    title: "Budget Management",
    subTitle: "Budget Management",
    icon: <LayoutDashboard size={ICON_SIZES.default} />,
    path: "/budget-management",
    isOpen: false,
    loader: null,
  },
];
