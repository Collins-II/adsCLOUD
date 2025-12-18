"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  BarChart2,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function AdvertiserSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/advertiser", icon: LayoutDashboard },
    { label: "Campaigns", href: "/advertiser/campaigns", icon: FileText },
    { label: "Creatives", href: "/advertiser/creatives", icon: CreditCard },
    { label: "Analytics", href: "/advertiser/analytics", icon: BarChart2 },
  ];

  return (
    <aside className="w-64 bg-background border-r h-full flex flex-col sticky top-0">
      <div className="px-6 py-6 font-bold text-lg border-b">AdsManager</div>
      <nav className="flex-1 flex flex-col p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium hover:bg-muted/50 transition-colors",
                isActive ? "bg-muted text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
