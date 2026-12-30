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
import { signupFinder } from "@/lib/services";
import { cn } from "@/lib/utils";

const schema = z.object({
  username: z.string().min(3, "Min 3 characters"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(10, "Invalid phone number"),
  password: z.string().min(8, "Min 8 characters"),
  confirmPassword: z.string(),
  terms: z.boolean().refine((v) => v === true, { message: "You must accept the terms" }),
}).refine((d) => d.password === d.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });

type FormData = z.infer<typeof schema>;

function passwordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];
const strengthColors = ["", "bg-[#dc2626]", "bg-amber-500", "bg-yellow-400", "bg-[#16a34a]"];

export default function SignupPage() {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);
  const [pw, setPw] = useState("");

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await signupFinder({ username: data.username, email: data.email, phone: data.phone, password: data.password });
      toast.success("Account created! Please log in.");
      router.push("/login");
    } catch {
      toast.error("Signup failed. Username or email may already be taken.");
    }
  };

  const strength = passwordStrength(pw);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link href="/" className="flex justify-center mb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a34a] text-white font-bold text-lg">L</span>
          </Link>
          <CardTitle className="text-2xl">Create Finder Account</CardTitle>
          <p className="text-sm text-[var(--muted-fg)]">Register to report found documents</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {[
              { id: "username", label: "Username", placeholder: "john_doe", type: "text" },
              { id: "email", label: "Email", placeholder: "john@example.com", type: "email" },
              { id: "phone", label: "Phone", placeholder: "+254700000000", type: "tel" },
            ].map(({ id, label, placeholder, type }) => (
              <div key={id} className="flex flex-col gap-1.5">
                <Label htmlFor={id}>{label}</Label>
                <Input id={id} type={type} placeholder={placeholder} {...register(id as keyof FormData)} aria-invalid={!!errors[id as keyof FormData]} />
                {errors[id as keyof FormData] && <p className="text-xs text-[#dc2626]">{errors[id as keyof FormData]?.message}</p>}
              </div>
            ))}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPw ? "text" : "password"} placeholder="••••••••"
                  {...register("password", { onChange: (e) => setPw(e.target.value) })} />
                <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-fg)]" aria-label="Toggle password">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {pw && (
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i <= strength ? strengthColors[strength] : "bg-[var(--border)]")} />
                    ))}
                  </div>
                  <span className="text-xs text-[var(--muted-fg)]">{strengthLabels[strength]}</span>
                </div>
              )}
              {errors.password && <p className="text-xs text-[#dc2626]">{errors.password.message}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" placeholder="••••••••" {...register("confirmPassword")} />
              {errors.confirmPassword && <p className="text-xs text-[#dc2626]">{errors.confirmPassword.message}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <input id="terms" type="checkbox" {...register("terms")} className="h-4 w-4 rounded border-[var(--border)] accent-[#16a34a]" />
                <label htmlFor="terms" className="text-sm text-[var(--muted-fg)] cursor-pointer">
                  I agree to the <span className="text-[#16a34a] font-medium">Terms &amp; Conditions</span>
                </label>
              </div>
              {errors.terms && <p className="text-xs text-[#dc2626]">{errors.terms.message}</p>}
            </div>

            <Button type="submit" className="w-full mt-2" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-sm text-[var(--muted-fg)] mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-[#16a34a] font-medium hover:underline">Sign in</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
