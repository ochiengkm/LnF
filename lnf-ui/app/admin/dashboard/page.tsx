"use client";
import Link from "next/link";
import { Users, FileText, TrendingUp, UserCheck, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";

const kpis = [
  { label: "Total Users", value: "—", icon: Users, color: "text-blue-600" },
  { label: "Total Documents", value: "—", icon: FileText, color: "text-[#16a34a]" },
  { label: "Return Rate", value: "—", icon: TrendingUp, color: "text-amber-600" },
  { label: "Active Finders", value: "—", icon: UserCheck, color: "text-purple-600" },
];

const lineData = [
  { month: "Jan", docs: 40 }, { month: "Feb", docs: 65 }, { month: "Mar", docs: 55 },
  { month: "Apr", docs: 90 }, { month: "May", docs: 75 }, { month: "Jun", docs: 110 },
];

const pieData = [
  { name: "National ID", value: 45 },
  { name: "Passport", value: 20 },
  { name: "Birth Cert", value: 15 },
  { name: "Education", value: 12 },
  { name: "Health Card", value: 8 },
];
const PIE_COLORS = ["#16a34a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899"];

const recentUsers = [
  { username: "alice", role: "FINDER", joined: "2024-06-01" },
  { username: "bob", role: "SEEKER", joined: "2024-06-03" },
  { username: "carol", role: "FINDER", joined: "2024-06-05" },
];

const roleVariant: Record<string, "admin" | "finder" | "seeker"> = {
  ADMIN: "admin", FINDER: "finder", SEEKER: "seeker",
};

const quickLinks = [
  { href: "/admin/users", label: "Manage Users", icon: Users },
  { href: "/admin/documents", label: "Manage Documents", icon: FileText },
];

export default function AdminDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-3">
              <Icon className={`h-6 w-6 ${color}`} />
              <div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-xs text-[var(--muted-fg)]">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Documents Captured Over Time</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={lineData}>
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--muted-fg)" }} />
                <YAxis tick={{ fontSize: 12, fill: "var(--muted-fg)" }} />
                <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="docs" stroke="#16a34a" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Document Types Distribution</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name }) => name}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent registrations */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent Registrations</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/users">View all <ArrowRight className="h-3 w-3 ml-1" /></Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  {["Username", "Role", "Joined"].map((h) => (
                    <th key={h} className="px-4 py-2 text-left font-medium text-[var(--muted-fg)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((u) => (
                  <tr key={u.username} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-4 py-2.5 font-medium">{u.username}</td>
                    <td className="px-4 py-2.5"><Badge variant={roleVariant[u.role] ?? "default"}>{u.role}</Badge></td>
                    <td className="px-4 py-2.5 text-[var(--muted-fg)]">{u.joined}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Quick links */}
        <Card>
          <CardHeader><CardTitle>Quick Links</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-2">
            {quickLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}
                className="flex items-center justify-between rounded-lg border border-[var(--border)] px-4 py-3 hover:bg-[var(--surface-raised)] transition-colors">
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-[#16a34a]" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--muted-fg)]" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
