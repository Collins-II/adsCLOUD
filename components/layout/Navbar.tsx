"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  ChevronDown,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------
   Replace with real auth + data hooks
--------------------------------------------------------- */
function useAuth() {
  return {
    user: {
      name: "John Doe",
      role: "advertiser" as "publisher" | "advertiser",
      onboardingProgress: 60,
      balance: 1240.5,
      notifications: [
        { id: 1, text: "New payout processed" },
        { id: 2, text: "Site approved successfully" },
      ],
    },
    isAuthenticated: true,
  };
}

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  /* ------------------------------------------------------------
     Scroll behavior
  ------------------------------------------------------------ */
  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 8);
      setHidden(currentY > lastScrollY && currentY > 80);
      setLastScrollY(currentY);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastScrollY]);

  const NavLink = ({
    href,
    label,
    onClick,
  }: {
    href: string;
    label: string;
    onClick?: () => void;
  }) => (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "text-sm font-medium transition-colors",
        pathname === href
          ? "text-primary"
          : "text-muted-foreground hover:text-primary"
      )}
    >
      {label}
    </Link>
  );

  const onboardingIncomplete =
    isAuthenticated && user.onboardingProgress < 100;

  return (
    <>
      {/* ================= DESKTOP HEADER ================= */}
      <motion.header
        animate={{ y: hidden ? -100 : 0 }}
        transition={{ duration: 0.25 }}
        className={cn(
          "sticky top-0 z-50 bg-background/80 backdrop-blur border-b transition-shadow",
          scrolled ? "shadow-sm" : "border-transparent"
        )}
      >
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="font-bold text-lg">
              AdsCLOUD
            </Link>

            {/* Desktop Navigation */}
            <NavigationMenu className="hidden md:flex">
              <NavigationMenuList className="gap-6">
                {isAuthenticated && user.role === "publisher" && (
                  <>
                    <NavLink href="/dashboard/publisher" label="Dashboard" />
                    <NavLink href="/dashboard/publisher/sites" label="Sites" />
                    <NavLink href="/dashboard/publisher/earnings" label="Earnings" />
                    <NavLink href="/dashboard/publisher/analytics" label="Analytics" />
                  </>
                )}

                {isAuthenticated && user.role === "advertiser" && (
                  <>
                    <NavLink href="/dashboard/advertiser" label="Dashboard" />
                    <NavLink href="/dashboard/advertiser/campaigns" label="Campaigns" />
                    <NavLink href="/dashboard/advertiser/creatives" label="Creatives" />
                    <NavLink href="/dashboard/advertiser/billing" label="Billing" />
                  </>
                )}
              </NavigationMenuList>
            </NavigationMenu>

            {/* Desktop Right Actions */}
            {isAuthenticated && (
              <div className="hidden md:flex items-center gap-4">
                {/* Notifications */}
                <DropdownMenu>
                  <DropdownMenuTrigger className="relative">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    {user.notifications.length > 0 && (
                      <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-primary" />
                    )}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    {user.notifications.map((n) => (
                      <DropdownMenuItem key={n.id}>
                        {n.text}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="gap-2">
                      {user.name}
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link
                        href={
                          user.role === "publisher"
                            ? "/publisher"
                            : "/advertiser"
                        }
                      >
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}

            {/* Mobile Toggle */}
            <button aria-label="button-x"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </motion.header>

      {/* ================= MOBILE MENU ================= */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background"
          >
            <div className="flex h-16 items-center justify-between px-4 border-b">
              <span className="font-bold">Menu</span>
              <button aria-label="button-x" onClick={() => setMobileOpen(false)}>
                <X />
              </button>
            </div>

            <div className="flex flex-col gap-6 px-4 py-6">
             
              {/* Nav Links */}
              {user.role === "publisher" && (
                <>
                  <NavLink href="/publisher" label="Dashboard" onClick={() => setMobileOpen(false)} />
                  <NavLink href="/publisher/sites" label="Sites" onClick={() => setMobileOpen(false)} />
                  <NavLink href="/publisher/earnings" label="Earnings" onClick={() => setMobileOpen(false)} />
                  <NavLink href="/publisher/analytics" label="Analytics" onClick={() => setMobileOpen(false)} />
                </>
              )}

              {user.role === "advertiser" && (
                <>
                  <NavLink href="/advertiser" label="Dashboard" onClick={() => setMobileOpen(false)} />
                  <NavLink href="/advertiser/campaigns" label="Campaigns" onClick={() => setMobileOpen(false)} />
                  <NavLink href="/advertiser/creatives" label="Creatives" onClick={() => setMobileOpen(false)} />
                  <NavLink href="/advertiser/billing" label="Billing" onClick={() => setMobileOpen(false)} />
                </>
              )}

              <Button variant="destructive" className="mt-4">
                Logout
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
