"use client";
import { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { MapPin, Trash2, CheckCircle, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/documents/status-badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/store/auth";
import { confirmDelivery, confirmPickup, deleteDocument, requestDocument } from "@/lib/services";
import type { Document } from "@/types";

const timelineSteps = ["Captured", "Contact Set", "Location Set", "Delivered", "Picked Up"];

export function DocumentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [dobInput, setDobInput] = useState("");

  const { data: doc, isLoading } = useQuery<Document | null>({
    queryKey: ["doc-detail", id],
    queryFn: async () => null,
    enabled: false,
  });

  const deliverMutation = useMutation({
    mutationFn: (docNo: string) => confirmDelivery(docNo),
    onSuccess: () => { toast.success("Delivery confirmed!"); qc.invalidateQueries({ queryKey: ["doc-detail", id] }); },
    onError: () => toast.error("Failed to confirm delivery."),
  });

  const pickupMutation = useMutation({
    mutationFn: (docNo: string) => confirmPickup(docNo),
    onSuccess: () => { toast.success("Pickup confirmed!"); qc.invalidateQueries({ queryKey: ["doc-detail", id] }); },
    onError: () => toast.error("Failed to confirm pickup."),
  });

  const deleteMutation = useMutation({
    mutationFn: (docNo: string) => deleteDocument(docNo),
    onSuccess: () => { toast.success("Document deleted."); router.push("/documents"); },
    onError: () => toast.error("Failed to delete document."),
  });

  const claimMutation = useMutation({
    mutationFn: ({ docNo, dob }: { docNo: string; dob: string }) => requestDocument(docNo, dob),
    onSuccess: () => { toast.success("Ownership verified!"); qc.invalidateQueries({ queryKey: ["doc-detail", id] }); },
    onError: () => toast.error("Verification failed. Check your date of birth."),
  });

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto flex flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Document Detail</h1>
        <Button variant="outline" onClick={() => router.back()}>← Back</Button>
      </div>

      {!doc && (
        <Card>
          <CardContent className="p-8 text-center text-[var(--muted-fg)]">
            <p className="font-medium text-[var(--foreground)]">Document #{id}</p>
            <p className="text-sm mt-1">Use the search page to look up a document by type and number.</p>
            <Button className="mt-4" onClick={() => router.push("/documents")}>Search Documents</Button>
          </CardContent>
        </Card>
      )}

      {doc && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Document Info</CardTitle>
              <StatusBadge status={doc.status} />
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-[var(--muted-fg)]">Type</p><p className="font-medium">{doc.docType}</p></div>
              <div><p className="text-[var(--muted-fg)]">Number</p><p className="font-mono font-medium">{doc.documentNo}</p></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Status Timeline</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                {timelineSteps.map((s, i) => (
                  <div key={s} className="flex items-center gap-1 flex-1">
                    <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs shrink-0 ${i <= timelineSteps.indexOf(doc.status) ? "bg-[#16a34a] text-white" : "bg-[var(--border)] text-[var(--muted-fg)]"}`}>
                      {i + 1}
                    </div>
                    <span className="text-xs hidden sm:block text-[var(--muted-fg)]">{s}</span>
                    {i < timelineSteps.length - 1 && <div className="h-px flex-1 bg-[var(--border)]" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {user?.role === "FINDER" && (
                <Button onClick={() => deliverMutation.mutate(doc.documentNo)} disabled={deliverMutation.isPending}>
                  <Package className="h-4 w-4" />Confirm Delivery
                </Button>
              )}
              {user?.role === "SEEKER" && (
                <>
                  <div className="flex gap-2 w-full">
                    <input type="date" value={dobInput} onChange={(e) => setDobInput(e.target.value)}
                      className="flex h-10 rounded-lg border border-[var(--border)] bg-[var(--input-bg)] text-[var(--foreground)] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a]" />
                    <Button onClick={() => claimMutation.mutate({ docNo: doc.documentNo, dob: dobInput })} disabled={!dobInput || claimMutation.isPending}>
                      Verify Ownership
                    </Button>
                  </div>
                  <Button onClick={() => pickupMutation.mutate(doc.documentNo)} disabled={pickupMutation.isPending}>
                    <CheckCircle className="h-4 w-4" />Confirm Pickup
                  </Button>
                </>
              )}
              {doc.hasLocation && (
                <Button variant="outline" onClick={() => router.push(`/documents?docType=${doc.docType}&documentNo=${doc.documentNo}`)}>
                  <MapPin className="h-4 w-4" />View Location
                </Button>
              )}
              <Button variant="danger" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-4 w-4" />Delete
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Document"
        description="This action cannot be undone. The document record will be permanently removed."
        onConfirm={() => doc && deleteMutation.mutate(doc.documentNo)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
