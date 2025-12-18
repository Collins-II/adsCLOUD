"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BarChart3, ShieldCheck, Zap, Globe, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 py-28">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-6xl font-bold tracking-tight"
          >
            Monetize & Advertise
            <span className="block text-primary">Smarter. Faster. Fairer.</span>
          </motion.h1>
            <motion.p className="mt-6 text-lg text-muted-foreground">
              A modern ads platform for publishers and advertisers — transparent
              auctions, CPM & CPC support, real-time analytics, and bot-safe
              impressions.
            </motion.p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button size="lg">Start Monetizing</Button>
              <Button size="lg" variant="outline">
                View Dashboard
              </Button>
            </div>
          </motion.div>
        </div>

        {/* gradient blur */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-primary/10 to-transparent" />
      </section>

      {/* ---------------- TRUST STRIP ---------------- */}
      <section className="border-y bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-10 grid grid-cols-2 gap-6 text-sm text-muted-foreground md:grid-cols-4">
          <div>MRC Viewability</div>
          <div>Bot-Protected</div>
          <div>Hourly Reporting</div>
          <div>Fast Payouts</div>
        </div>
      </section>

      {/* ---------------- FEATURES ---------------- */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-14 max-w-2xl">
          <h2 className="text-3xl font-bold">Built for performance</h2>
          <p className="mt-3 text-muted-foreground">
            Every part of the platform is designed to increase yield while
            protecting advertiser trust.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={BarChart3}
            title="Real-Time Auctions"
            desc="Weighted bidding, CPM/CPC logic, and priority-based serving."
          />
          <FeatureCard
            icon={Zap}
            title="Auto Optimization"
            desc="Refresh, lazy load, device & size detection out of the box."
          />
          <FeatureCard
            icon={ShieldCheck}
            title="Fraud Protection"
            desc="IP dedupe, UA heuristics, viewability enforcement."
          />
          <FeatureCard
            icon={Globe}
            title="Global Ready"
            desc="Geo targeting, device targeting, multi-site support."
          />
        </div>
      </section>

      {/* ---------------- PUBLISHERS ---------------- */}
      <section id="publishers" className="bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-24 grid gap-16 lg:grid-cols-2">
          <div>
            <h3 className="text-3xl font-bold">For Publishers</h3>
            <p className="mt-4 text-muted-foreground">
              Monetize without sacrificing UX. Transparent earnings, hourly
              stats, and fast payouts.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              <li>• CPM & CPC campaigns</li>
              <li>• Viewability-based billing</li>
              <li>• Redis-powered performance</li>
              <li>• Automated payouts</li>
            </ul>
            <Button className="mt-8">Join as Publisher</Button>
          </div>
          <Card className="rounded-2xl shadow-lg">
            <CardContent className="p-6">
              <div className="text-sm text-muted-foreground">Estimated Monthly Revenue</div>
              <div className="mt-4 text-4xl font-bold">$3,420</div>
              <div className="mt-2 text-xs text-muted-foreground">Based on 120k impressions</div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ---------------- ADVERTISERS ---------------- */}
      <section id="advertisers" className="mx-auto max-w-7xl px-6 py-24 grid gap-16 lg:grid-cols-2">
        <Card className="rounded-2xl shadow-lg order-2 lg:order-1">
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Campaign Spend</div>
            <div className="mt-4 text-4xl font-bold">$1,200</div>
            <div className="mt-2 text-xs text-muted-foreground">CTR: 2.4%</div>
          </CardContent>
        </Card>
        <div className="order-1 lg:order-2">
          <h3 className="text-3xl font-bold">For Advertisers</h3>
          <p className="mt-4 text-muted-foreground">
            Buy clean traffic with full control over bids, targeting, and spend.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li>• CPC & CPM bidding</li>
            <li>• Category & geo targeting</li>
            <li>• Budget enforcement</li>
            <li>• Real-time performance</li>
          </ul>
          <Button className="mt-8">Launch Campaign</Button>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="border-t">
        <div className="mx-auto max-w-7xl px-6 py-20 text-center">
          <h3 className="text-3xl font-bold">Start earning or advertising today</h3>
          <p className="mt-4 text-muted-foreground">
            Built for scale, transparency, and performance.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button size="lg">Create Account</Button>
            <Button size="lg" variant="outline">
              Contact Sales <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="border-t bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-10 text-sm text-muted-foreground flex flex-col gap-4 md:flex-row md:justify-between">
          <span>© {new Date().getFullYear()} AdsManager</span>
          <div className="flex gap-6">
            <Link href="#">Privacy</Link>
            <Link href="#">Terms</Link>
            <Link href="#">Docs</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  desc,
}: {
  icon: any;
  title: string;
  desc: string;
}) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card className="h-full rounded-2xl">
        <CardContent className="p-6">
          <Icon className="h-6 w-6 text-primary" />
          <h4 className="mt-4 font-semibold">{title}</h4>
          <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
