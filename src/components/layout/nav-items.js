import { CircleAlert, House, ListChecks, Receipt, SquarePen, Upload, Users } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", title: "Home", icon: House },
  { href: "/invoices", label: "All bills", title: "All bills", icon: Receipt },
  { href: "/upload", label: "Upload bill", title: "Upload bill", icon: Upload },
  { href: "/manual", label: "Add bill manually", title: "Add bill manually", icon: SquarePen },
  { href: "/review", label: "Bills to check", title: "Bills to check", icon: ListChecks },
  { href: "/users", label: "Team", title: "Team", icon: Users, ownerOnly: true },
];

export const REVIEW_TITLE_ICON = CircleAlert;
