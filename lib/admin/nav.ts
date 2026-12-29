import {
  Armchair,
  Boxes,
  ChartColumn,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  type LucideIcon,
  QrCode,
  ReceiptText,
  Settings,
  Sparkles,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  keywords: string[];
  description: string;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, keywords: ["dashboard", "home", "revenue"], description: "Today at a glance" },
  { href: "/admin/tables", label: "Tables", icon: Armchair, keywords: ["floor", "seating", "reservation"], description: "Floor plan and sessions" },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText, keywords: ["kot", "order list"], description: "Incoming and past orders" },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed, keywords: ["dish", "food", "category", "price"], description: "Dishes, prices and 3D assets" },
  { href: "/admin/kitchen", label: "Kitchen Display", icon: ChefHat, keywords: ["kds", "kot", "kitchen"], description: "Live kitchen tickets" },
  { href: "/admin/billing", label: "Billing", icon: CreditCard, keywords: ["invoice", "payment", "gst", "receipt"], description: "Bills, invoices, payments" },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes, keywords: ["stock", "ingredient", "supplier", "waste"], description: "Ingredient stock" },
  { href: "/admin/ai-insights", label: "AI Insights", icon: Sparkles, keywords: ["forecast", "predict", "recommend"], description: "Demand and stock forecasts" },
  { href: "/admin/customers", label: "Customers", icon: UsersRound, keywords: ["guest", "loyalty", "visits"], description: "Guest history" },
  { href: "/admin/reports", label: "Reports", icon: ChartColumn, keywords: ["sales", "export", "analytics"], description: "Sales and operations reports" },
  { href: "/admin/qr-management", label: "QR Management", icon: QrCode, keywords: ["qr", "token", "print"], description: "Table QR codes" },
  { href: "/admin/settings", label: "Settings", icon: Settings, keywords: ["tax", "staff", "roles", "profile"], description: "Restaurant configuration" },
];

export function isNavActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}
