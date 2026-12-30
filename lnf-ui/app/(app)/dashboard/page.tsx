"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Upload, Search, FileText, CheckCircle, Clock, Package, RotateCcw, Bell } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/auth";

const quickActions = [
  { href: "/documents/capture", icon: Upload, label: "Capture Document", desc: "Report a document you found", color: "bg-[#16a34a]/10 text-[#16a34a]" },
  { href: "/documents", icon: Search, label: "Search Document", desc: "Find a lost document", color: "bg-blue-100 text-blue-700" },
  { href: "/documents", icon: FileText, label: "My Documents", desc: "View your document history", color: "bg-purple-100 text-purple-700" },
];

const statusCards = [
  { label: "Active", icon: Clock, value: "—", color: "text-amber-600" },
  { label: "Delivered", icon: Package, value: "—", color: "text-blue-600" },
  { label: "Picked Up", icon: CheckCircle, value: "—", color: "text-[#16a34a]" },
  { label: "Pending", icon: RotateCcw, value: "—", color: "text-[var(--muted-fg)]" },
];

const roleVariant: Record<string, "admin" | "finder" | "seeker"> = {
  ADMIN: "admin", FINDER: "finder", SEEKER: "seeker",
};

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <div className="flex flex-col gap-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-[#16a34a] border-0 text-white">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Welcome back</p>
              <h1 className="text-2xl font-bold">{user?.username ?? "User"}</h1>
              {user?.role && (
                <Badge variant={roleVariant[user.role] ?? "default"} className="mt-2 bg-white/20 text-white border-0">
                  {user.role}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors" aria-label="Notifications">
                <Bell className="h-5 w-5 text-white" />
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#dc2626] text-[10px] font-bold text-white">0</span>
              </button>
              <div className="hidden sm:flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-3xl font-bold">
                {user?.username?.[0]?.toUpperCase() ?? "U"}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statusCards.map(({ label, icon: Icon, value, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <Icon className={`h-5 w-5 ${color}`} />
                <div>
                  <p className="text-xl font-bold">{value}</p>
                  <p className="text-xs text-[var(--muted-fg)]">{label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {quickActions.map(({ href, icon: Icon, label, desc, color }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05 }}>
              <Link href={href}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color} shrink-0`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold">{label}</p>
                      <p className="text-sm text-[var(--muted-fg)] mt-0.5">{desc}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <Card>
          <CardContent className="p-8 flex flex-col items-center justify-center text-center text-[var(--muted-fg)]">
            <FileText className="h-10 w-10 mb-3 opacity-30" />
            <p className="font-medium text-[var(--foreground)]">No recent activity</p>
            <p className="text-sm mt-1">Your document activity will appear here.</p>
            <Button variant="outline" className="mt-4" asChild>
              <Link href="/documents/capture">Capture a Document</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
