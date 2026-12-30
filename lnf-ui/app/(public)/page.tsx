"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Upload, CheckCircle, CreditCard, BookOpen, Heart, GraduationCap, FileText, HelpCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const docTypes = [
  { icon: CreditCard, label: "National ID" },
  { icon: FileText, label: "Passport" },
  { icon: BookOpen, label: "Birth Certificate" },
  { icon: GraduationCap, label: "Education Certificate" },
  { icon: Heart, label: "Health Card" },
  { icon: HelpCircle, label: "Other" },
];

const steps = [
  { icon: Search, title: "Find", desc: "Search for your document by type and number." },
  { icon: CheckCircle, title: "Verify", desc: "Confirm ownership using your date of birth as a PIN." },
  { icon: ArrowRight, title: "Collect", desc: "Get the drop-off location and pick up your document." },
];

const stats = [
  { value: "2,400+", label: "Documents Found" },
  { value: "1,800+", label: "Documents Returned" },
  { value: "600+", label: "Active Finders" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Minimal public nav */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16a34a] text-white text-sm font-bold">L</span>
            LnF
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild><Link href="/login">Login</Link></Button>
            <Button asChild><Link href="/signup">Sign Up</Link></Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-24 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="inline-block rounded-full bg-[#16a34a]/10 px-4 py-1.5 text-sm font-medium text-[#16a34a] mb-6">
            Kenya&apos;s Lost &amp; Found Platform
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-6">
            Lost your document?<br />
            <span className="text-[#16a34a]">Someone found it.</span>
          </h1>
          <p className="text-lg text-[var(--muted-fg)] max-w-2xl mx-auto mb-10">
            LnF connects Kenyans who find lost documents with their rightful owners — securely and quickly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/documents"><Search className="h-5 w-5" />Find My Document</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/documents/capture"><Upload className="h-5 w-5" />I Found a Document</Link>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-3 gap-8 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-bold text-[#16a34a]">{s.value}</p>
              <p className="text-sm text-[var(--muted-fg)] mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-24">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid sm:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <motion.div key={step.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
              className="flex flex-col items-center text-center p-6 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#16a34a]/10 mb-4">
                <step.icon className="h-7 w-7 text-[#16a34a]" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
              <p className="text-[var(--muted-fg)] text-sm">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Document types */}
      <section className="bg-[var(--surface)] border-y border-[var(--border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-24">
          <h2 className="text-3xl font-bold text-center mb-12">Supported Documents</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {docTypes.map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-3 p-4 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:border-[#16a34a] transition-colors">
                <Icon className="h-8 w-8 text-[#16a34a]" />
                <span className="text-xs font-medium text-center text-[var(--foreground)]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-7xl px-4 sm:px-6 py-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--muted-fg)]">
        <p>© 2025 LnF. Built for Kenya.</p>
        <div className="flex gap-6">
          <Link href="/about" className="hover:text-[var(--foreground)] transition-colors">About</Link>
          <Link href="/login" className="hover:text-[var(--foreground)] transition-colors">Login</Link>
          <Link href="/signup" className="hover:text-[var(--foreground)] transition-colors">Sign Up</Link>
        </div>
      </footer>
    </div>
  );
}
