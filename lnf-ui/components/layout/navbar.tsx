"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import { FileText, LayoutDashboard, User, Settings, LogOut, Menu, X, Shield, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/profile", label: "Profile", icon: User },
];

export function Navbar() {
  return (
    <Suspense fallback={<NavbarSkeleton />}>
      <NavbarInner />
    </Suspense>
  );
}

function NavbarSkeleton() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#e4e4e7] dark:border-[#27272a] bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6" />
    </header>
  );
}

function NavbarInner() {
  const { user, logout } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);

  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
    setDark((d) => !d);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#e4e4e7] dark:border-[#27272a] bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16a34a] text-white text-sm font-bold">L</span>
          <span className="hidden sm:block">LnF</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname.startsWith(href)
                  ? "bg-[#16a34a]/10 text-[#16a34a]"
                  : "text-[#71717a] hover:text-foreground hover:bg-[#f4f4f5] dark:hover:bg-[#18181b]"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
          {user?.role === "ADMIN" && (
            <Link
              href="/admin/dashboard"
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname.startsWith("/admin")
                  ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                  : "text-[#71717a] hover:text-foreground hover:bg-[#f4f4f5] dark:hover:bg-[#18181b]"
              )}
            >
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleDark} aria-label="Toggle dark mode">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {user && (
            <div className="relative group hidden md:block">
              <button className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#f4f4f5] dark:hover:bg-[#18181b] transition-colors">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#16a34a] text-white text-xs font-bold">
                  {user.username[0].toUpperCase()}
                </span>
                <span className="hidden sm:block">{user.username}</span>
              </button>
              <div className="absolute right-0 top-full mt-1 w-48 rounded-xl border border-[#e4e4e7] dark:border-[#27272a] bg-white dark:bg-[#18181b] shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                <Link href="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-[#f4f4f5] dark:hover:bg-[#27272a] rounded-t-xl">
                  <User className="h-4 w-4" /> Profile
                </Link>
                <Link href="/settings" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-[#f4f4f5] dark:hover:bg-[#27272a]">
                  <Settings className="h-4 w-4" /> Settings
                </Link>
                <button onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#dc2626] hover:bg-[#f4f4f5] dark:hover:bg-[#27272a] rounded-b-xl">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            </div>
          )}

          {/* Mobile hamburger */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu">
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#e4e4e7] dark:border-[#27272a] bg-white dark:bg-[#0a0a0a] px-4 py-3 flex flex-col gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)}
              className={cn("flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium",
                pathname.startsWith(href) ? "bg-[#16a34a]/10 text-[#16a34a]" : "text-[#71717a]"
              )}>
              <Icon className="h-4 w-4" />{label}
            </Link>
          ))}
          {user?.role === "ADMIN" && (
            <Link href="/admin/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#71717a]">
              <Shield className="h-4 w-4" />Admin
            </Link>
          )}
          <button onClick={handleLogout} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#dc2626]">
            <LogOut className="h-4 w-4" />Logout
          </button>
        </div>
      )}
    </header>
  );
}
