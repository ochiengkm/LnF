"use client";
import { Button } from "@/components/ui/button";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html>
      <body className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-[#f4f4f5]">
        <p className="text-8xl font-bold text-[#dc2626]">500</p>
        <h1 className="text-2xl font-bold mt-4">Something went wrong</h1>
        <p className="text-[#71717a] mt-2">An unexpected error occurred. Please try again.</p>
        <Button className="mt-6" onClick={reset}>Try Again</Button>
      </body>
    </html>
  );
}
