import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-[#f4f4f5] dark:bg-[#0a0a0a]">
      <p className="text-8xl font-bold text-[#16a34a]">404</p>
      <h1 className="text-2xl font-bold mt-4">Page Not Found</h1>
      <p className="text-[#71717a] mt-2">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Button className="mt-6" asChild><Link href="/">Go Home</Link></Button>
    </div>
  );
}
