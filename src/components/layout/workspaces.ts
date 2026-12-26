import {
  Award,
  BarChart3,
  BookOpenText,
  Flag,
  FlaskConical,
  History,
  Landmark,
  LayoutDashboard,
  PlaySquare,
  Sprout,
  Sun,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";

// Navigation is grouped by what the trader is doing, not alphabetically:
// run the day → read performance → research → manage capital → grow.
export const navGroups = [
  {
    label: "Command",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/today", label: "Today", icon: Sun },
    ],
  },
  {
    label: "Performance",
    items: [
      { href: "/journal", label: "Journal", icon: BookOpenText },
      { href: "/trades-album", label: "Trades Album", icon: PlaySquare },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/edge", label: "Edge Review", icon: TrendingUp },
    ],
  },
  {
    label: "Research",
    items: [
      { href: "/strategy-lab", label: "Strategy Lab", icon: FlaskConical },
      { href: "/backtesting", label: "Backtesting", icon: History },
    ],
  },
  {
    label: "Capital",
    items: [
      { href: "/accounts", label: "Accounts", icon: Landmark },
      { href: "/prop-firms", label: "Prop Firms", icon: Wallet },
    ],
  },
  {
    label: "Growth",
    items: [
      { href: "/discipline", label: "Discipline", icon: Target },
      { href: "/goals", label: "Goals", icon: Flag },
      { href: "/achievements", label: "Achievements", icon: Award },
      { href: "/mindset", label: "Mindset", icon: Sprout },
    ],
  },
];
