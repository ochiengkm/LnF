import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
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

      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-20">
        <h1 className="text-4xl font-bold mb-6">About LnF</h1>
        <p className="text-lg text-[var(--muted-fg)] mb-8">
          LnF (Lost &amp; Found) is a platform built for Kenya that connects people who find lost documents with their rightful owners — quickly, securely, and without friction.
        </p>

        <h2 className="text-2xl font-semibold mb-3">The Problem</h2>
        <p className="text-[var(--muted-fg)] mb-8">
          Millions of Kenyans lose critical documents every year — National IDs, Passports, Birth Certificates, and more. Recovering them is often slow, expensive, and uncertain. Finders have no easy way to connect with owners.
        </p>

        <h2 className="text-2xl font-semibold mb-3">Our Solution</h2>
        <p className="text-[var(--muted-fg)] mb-8">
          LnF provides a simple registry. Finders capture found documents and set a drop-off location. Seekers verify ownership using their date of birth as a PIN — no passwords to remember, no accounts to create for the owner.
        </p>

        <h2 className="text-2xl font-semibold mb-3">Supported Documents</h2>
        <ul className="list-disc list-inside text-[var(--muted-fg)] mb-8 space-y-1">
          <li>National ID</li>
          <li>Passport</li>
          <li>Birth Certificate</li>
          <li>Education Certificate</li>
          <li>Health Card</li>
        </ul>

        <div className="flex gap-4">
          <Button asChild><Link href="/documents">Find My Document</Link></Button>
          <Button variant="outline" asChild><Link href="/">Back to Home</Link></Button>
        </div>
      </main>

      <footer className="mx-auto max-w-7xl px-4 sm:px-6 py-8 text-center text-sm text-[var(--muted-fg)] border-t border-[var(--border)]">
        © 2025 LnF. Built for Kenya.
      </footer>
    </div>
  );
}
