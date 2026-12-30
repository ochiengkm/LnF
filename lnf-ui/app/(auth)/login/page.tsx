"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/store/auth";
import { login } from "@/lib/services";

const schema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await login(data.username, data.password);
      const maxAge = data.rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7;
      document.cookie = `token=${encodeURIComponent(res.data.token)}; path=/; max-age=${maxAge}; SameSite=Strict`;
      setUser(res.data.username, res.data.role, res.data.token);
      router.push("/dashboard");
    } catch {
      toast.error("Invalid credentials. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link href="/" className="flex justify-center mb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a34a] text-white font-bold text-lg">L</span>
          </Link>
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <p className="text-sm text-[var(--muted-fg)]">Sign in to your LnF account</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="username">Username</Label>
              <Input id="username" placeholder="your_username" {...register("username")} aria-invalid={!!errors.username} />
              {errors.username && <p className="text-xs text-[#dc2626]">{errors.username.message}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPw ? "text" : "password"} placeholder="••••••••" {...register("password")} aria-invalid={!!errors.password} />
                <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-fg)] hover:text-[var(--foreground)]" aria-label={showPw ? "Hide password" : "Show password"}>
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-[#dc2626]">{errors.password.message}</p>}
            </div>

            <div className="flex items-center gap-2">
              <input id="rememberMe" type="checkbox" {...register("rememberMe")} className="h-4 w-4 rounded border-[var(--border)] accent-[#16a34a]" />
              <label htmlFor="rememberMe" className="text-sm text-[var(--muted-fg)] cursor-pointer">Remember me</label>
            </div>

            <Button type="submit" className="w-full mt-2" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p className="text-center text-sm text-[var(--muted-fg)] mt-6">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-[#16a34a] font-medium hover:underline">Sign up as Finder</Link>
          </p>
          <p className="text-center text-sm text-[var(--muted-fg)] mt-2">
            Looking for your document?{" "}
            <Link href="/signup/seeker" className="text-[#16a34a] font-medium hover:underline">Register as Seeker</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
