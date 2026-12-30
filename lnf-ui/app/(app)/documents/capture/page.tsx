"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { CreditCard, FileText, BookOpen, GraduationCap, Heart, HelpCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { captureDocument, setContact, setLocation } from "@/lib/services";
import type { DocumentType } from "@/types";

const docTypes: { value: DocumentType; label: string; icon: React.ElementType }[] = [
  { value: "NATIONAL_ID", label: "National ID", icon: CreditCard },
  { value: "PASSPORT", label: "Passport", icon: FileText },
  { value: "BIRTH_CERTIFICATE", label: "Birth Certificate", icon: BookOpen },
  { value: "EDUCATION_CERTIFICATE", label: "Education Certificate", icon: GraduationCap },
  { value: "HEALTH_CARD", label: "Health Card", icon: Heart },
  { value: "OTHER", label: "Other", icon: HelpCircle },
];

const step1Schema = z.object({ documentNo: z.string().min(3, "Required"), ownerName: z.string().optional() });
const step2Schema = z.object({ contactName: z.string().min(2, "Required"), contactPhone: z.string().min(10, "Required"), contactEmail: z.string().email().optional().or(z.literal("")) });
const step3Schema = z.object({ latitude: z.string().min(1, "Required"), longitude: z.string().min(1, "Required"), description: z.string().optional() });

type Step1 = z.infer<typeof step1Schema>;
type Step2 = z.infer<typeof step2Schema>;
type Step3 = z.infer<typeof step3Schema>;

const steps = ["Document Details", "Contact Info", "Drop-off Location", "Review & Submit"];

export default function CapturePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [docType, setDocType] = useState<DocumentType>("NATIONAL_ID");
  const [s1, setS1] = useState<Step1 | null>(null);
  const [s2, setS2] = useState<Step2 | null>(null);
  const [capturedDocNo, setCapturedDocNo] = useState("");
  const [done, setDone] = useState(false);

  const form1 = useForm<Step1>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2>({ resolver: zodResolver(step2Schema) });
  const form3 = useForm<Step3>({ resolver: zodResolver(step3Schema) });

  const onStep1 = (data: Step1) => { setS1(data); setStep(1); };
  const onStep2 = (data: Step2) => { setS2(data); setStep(2); };
  const onStep3 = async (data: Step3) => {
    try {
      const res = await captureDocument(docType, { documentNo: s1!.documentNo, ownerName: s1!.ownerName ?? "" });
      const docNo = res.data.documentNo;
      setCapturedDocNo(docNo);
      await setContact(docNo, { name: s2!.contactName, phone: s2!.contactPhone, email: s2!.contactEmail });
      await setLocation(docNo, { latitude: parseFloat(data.latitude), longitude: parseFloat(data.longitude), description: data.description });
      setStep(3);
      setDone(true);
    } catch {
      toast.error("Failed to capture document. Please try again.");
    }
  };

  if (done) {
    return (
      <div className="max-w-lg mx-auto flex flex-col items-center text-center py-16 gap-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
          <CheckCircle className="h-16 w-16 text-[#16a34a]" />
        </motion.div>
        <h2 className="text-2xl font-bold">Document Captured!</h2>
        <p className="text-[var(--muted-fg)]">Document <span className="font-mono font-semibold text-[var(--foreground)]">{capturedDocNo}</span> has been registered successfully.</p>
        <div className="flex gap-3 mt-4">
          <Button onClick={() => router.push("/documents")}>Search Documents</Button>
          <Button variant="outline" onClick={() => { setStep(0); setDone(false); form1.reset(); form2.reset(); form3.reset(); }}>Capture Another</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Capture a Document</h1>
        <p className="text-[var(--muted-fg)] text-sm mt-1">Report a document you found in {steps.length} steps</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold shrink-0 transition-colors ${i <= step ? "bg-[#16a34a] text-white" : "bg-[var(--border)] text-[var(--muted-fg)]"}`}>{i + 1}</div>
            <span className={`text-xs hidden sm:block ${i === step ? "font-semibold text-[var(--foreground)]" : "text-[var(--muted-fg)]"}`}>{s}</span>
            {i < steps.length - 1 && <div className={`h-px flex-1 ${i < step ? "bg-[#16a34a]" : "bg-[var(--border)]"}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Card>
              <CardHeader><CardTitle>Document Details</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div>
                  <Label className="mb-2 block">Document Type</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {docTypes.map(({ value, label, icon: Icon }) => (
                      <button key={value} type="button" onClick={() => setDocType(value)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-xs font-medium transition-colors ${docType === value ? "border-[#16a34a] bg-[#16a34a]/5 text-[#16a34a]" : "border-[var(--border)] text-[var(--foreground)] hover:border-[#16a34a]/50"}`}>
                        <Icon className="h-5 w-5" />{label}
                      </button>
                    ))}
                  </div>
                </div>
                <form onSubmit={form1.handleSubmit(onStep1)} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="documentNo">Document Number</Label>
                    <Input id="documentNo" placeholder="e.g. 12345678" {...form1.register("documentNo")} />
                    {form1.formState.errors.documentNo && <p className="text-xs text-[#dc2626]">{form1.formState.errors.documentNo.message}</p>}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="ownerName">Owner Name (optional)</Label>
                    <Input id="ownerName" placeholder="If visible on document" {...form1.register("ownerName")} />
                  </div>
                  <Button type="submit" className="w-full">Next: Contact Info →</Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Card>
              <CardHeader><CardTitle>Your Contact Information</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={form2.handleSubmit(onStep2)} className="flex flex-col gap-4">
                  {[
                    { id: "contactName", label: "Your Name", placeholder: "John Doe" },
                    { id: "contactPhone", label: "Phone Number", placeholder: "+254700000000" },
                    { id: "contactEmail", label: "Email (optional)", placeholder: "john@example.com" },
                  ].map(({ id, label, placeholder }) => (
                    <div key={id} className="flex flex-col gap-1.5">
                      <Label htmlFor={id}>{label}</Label>
                      <Input id={id} placeholder={placeholder} {...form2.register(id as keyof Step2)} />
                      {form2.formState.errors[id as keyof Step2] && <p className="text-xs text-[#dc2626]">{form2.formState.errors[id as keyof Step2]?.message}</p>}
                    </div>
                  ))}
                  <div className="flex gap-3">
                    <Button type="button" variant="outline" onClick={() => setStep(0)} className="flex-1">← Back</Button>
                    <Button type="submit" className="flex-1">Next: Location →</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Card>
              <CardHeader><CardTitle>Drop-off Location</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={form3.handleSubmit(onStep3)} className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="latitude">Latitude</Label>
                      <Input id="latitude" placeholder="-1.2921" {...form3.register("latitude")} />
                      {form3.formState.errors.latitude && <p className="text-xs text-[#dc2626]">{form3.formState.errors.latitude.message}</p>}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="longitude">Longitude</Label>
                      <Input id="longitude" placeholder="36.8219" {...form3.register("longitude")} />
                      {form3.formState.errors.longitude && <p className="text-xs text-[#dc2626]">{form3.formState.errors.longitude.message}</p>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="description">Location Description</Label>
                    <Input id="description" placeholder="e.g. Nairobi CBD, Tom Mboya Street" {...form3.register("description")} />
                  </div>
                  <div className="flex gap-3">
                    <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">← Back</Button>
                    <Button type="submit" className="flex-1">Submit →</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
