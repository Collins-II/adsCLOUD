import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Dashboard - Portal",
  description: " Portal Dashboard",
};

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <div
    >
          <main className="flex-1 p-6 md:p-8 lg:p-10 overflow-y-auto scrollbar-hide bg-background/80 text-foreground">
            {children}
          </main>
    </div>
  );
}
