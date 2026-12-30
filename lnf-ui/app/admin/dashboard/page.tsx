"use client";
import { Users, FileText, TrendingUp, UserCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    </div>
  );
}
