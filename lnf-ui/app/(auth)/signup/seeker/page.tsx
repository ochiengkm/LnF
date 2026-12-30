"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { signupSeeker } from "@/lib/services";
import type { DocumentType } from "@/types";

const schema = z.object({
  documentNo: z.string().min(3, "Enter your document number"),
  docType: z.string().min(1, "Select document type"),
  dob: z.string().min(1, "Date of birth is required"),
});
type FormData = z.infer<typeof schema>;

const docTypes: { value: DocumentType; label: string }[] = [
  { value: "NATIONAL_ID", label: "National ID" },
  { value: "PASSPORT", label: "Passport" },
  { value: "BIRTH_CERTIFICATE", label: "Birth Certificate" },
  { value: "EDUCATION_CERTIFICATE", label: "Education Certificate" },
  { value: "HEALTH_CARD", label: "Health Card" },
  { value: "OTHER", label: "Other" },
];

export default function SeekerSignupPage() {
  const router = useRouter();
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await signupSeeker({ documentNo: data.documentNo, docType: data.docType as DocumentType, dob: data.dob });
      toast.success("Seeker account created! Log in with your document number and DOB.");
      router.push("/login");
    } catch {
      toast.error("Registration failed. Document may already be registered.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link href="/" className="flex justify-center mb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a34a] text-white font-bold text-lg">L</span>
          </Link>
          <CardTitle className="text-2xl">Find Your Document</CardTitle>
          <p className="text-sm text-[var(--muted-fg)]">Register as a seeker to claim your lost document</p>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-[#16a34a]/5 border border-[#16a34a]/20 p-4 mb-6 text-sm text-[var(--muted-fg)]">
            <p className="font-medium text-[var(--foreground)] mb-1">How the PIN system works</p>
            <p>Your <strong>document number</strong> is your username and your <strong>date of birth</strong> is your password. This ensures only the rightful owner can claim a document.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Document Type</Label>
              <Select onValueChange={(v) => setValue("docType", v)}>
                <SelectTrigger aria-label="Document type">
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>
                <SelectContent>
                  {docTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.docType && <p className="text-xs text-[#dc2626]">{errors.docType.message}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="documentNo">Document Number</Label>
              <Input id="documentNo" placeholder="e.g. 12345678" {...register("documentNo")} />
              {errors.documentNo && <p className="text-xs text-[#dc2626]">{errors.documentNo.message}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dob">Date of Birth (PIN)</Label>
              <Input id="dob" type="date" {...register("dob")} />
              {errors.dob && <p className="text-xs text-[#dc2626]">{errors.dob.message}</p>}
            </div>

            <Button type="submit" className="w-full mt-2" disabled={isSubmitting}>
              {isSubmitting ? "Registering..." : "Register as Seeker"}
            </Button>
          </form>

          <p className="text-center text-sm text-[var(--muted-fg)] mt-6">
            Want to report a found document?{" "}
            <Link href="/signup" className="text-[#16a34a] font-medium hover:underline">Sign up as Finder</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
