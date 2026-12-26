import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { LayoutDashboard, Users, FileText } from "lucide-react";

const adminLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/documents", label: "Documents", icon: FileText },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f4f5] dark:bg-[#0a0a0a]">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 flex gap-6">
        <aside className="hidden md:flex flex-col gap-1 w-48 shrink-0">
          {adminLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#71717a] hover:text-foreground hover:bg-white dark:hover:bg-[#18181b] transition-colors">
              <Icon className="h-4 w-4" />{label}
            </Link>
          ))}
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
