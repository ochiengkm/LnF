"use client";
import { use, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { MapPin, Trash2, CheckCircle, Package, Edit2, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/documents/status-badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/store/auth";
import { confirmDelivery, confirmPickup, deleteDocument, requestDocument, updateDocument, findLocation } from "@/lib/services";
import type { Document, Location } from "@/types";

const LocationMap = dynamic(
  () => import("@/components/maps/location-map").then((m) => m.LocationMap),
  { ssr: false, loading: () => <Skeleton className="h-56 w-full rounded-xl" /> }
);

const timelineSteps = ["Captured", "Contact Set", "Location Set", "Delivered", "Picked Up"];

function launchConfetti() {
  if (typeof window === "undefined") return;
  import("canvas-confetti").then(({ default: confetti }) => {
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ["#16a34a", "#15803d", "#ffffff"] });
  }).catch(() => {});
}

export function DocumentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [dobInput, setDobInput] = useState("");
  const [editing, setEditing] = useState(false);
  const [editFields, setEditFields] = useState<Record<string, string>>({});

  const { data: doc, isLoading } = useQuery<Document | null>({
    queryKey: ["doc-detail", id],
    queryFn: async () => null,
    enabled: false,
  });

  const { data: location } = useQuery<Location | null>({
    queryKey: ["doc-location", doc?.docType, doc?.documentNo],
    queryFn: () => doc ? findLocation(doc.docType, doc.documentNo).then((r) => r.data) : null,
    enabled: !!doc?.hasLocation,
  });

  useEffect(() => {
    if (doc) setEditFields({ documentNo: doc.documentNo });
  }, [doc]);

  const deliverMutation = useMutation({
    mutationFn: (docNo: string) => confirmDelivery(docNo),
    onMutate: async (docNo) => {
      await qc.cancelQueries({ queryKey: ["doc-detail", id] });
      const prev = qc.getQueryData<Document | null>(["doc-detail", id]);
      qc.setQueryData(["doc-detail", id], (old: Document | null) => old ? { ...old, status: "DELIVERED" as const } : old);
      return { prev };
    },
    onError: (_e, _v, ctx) => { qc.setQueryData(["doc-detail", id], ctx?.prev); toast.error("Failed to confirm delivery."); },
    onSuccess: () => toast.success("Delivery confirmed!"),
    onSettled: () => qc.invalidateQueries({ queryKey: ["doc-detail", id] }),
  });

  const pickupMutation = useMutation({
    mutationFn: (docNo: string) => confirmPickup(docNo),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ["doc-detail", id] });
      const prev = qc.getQueryData<Document | null>(["doc-detail", id]);
      qc.setQueryData(["doc-detail", id], (old: Document | null) => old ? { ...old, status: "PICKED_UP" as const } : old);
      return { prev };
    },
    onError: (_e, _v, ctx) => { qc.setQueryData(["doc-detail", id], ctx?.prev); toast.error("Failed to confirm pickup."); },
    onSuccess: () => { toast.success("Pickup confirmed! 🎉"); launchConfetti(); },
    onSettled: () => qc.invalidateQueries({ queryKey: ["doc-detail", id] }),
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

  const editMutation = useMutation({
    mutationFn: ({ docNo, data }: { docNo: string; data: Record<string, string> }) => updateDocument(docNo, data),
    onSuccess: () => { toast.success("Document updated."); setEditing(false); qc.invalidateQueries({ queryKey: ["doc-detail", id] }); },
    onError: () => toast.error("Failed to update document."),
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

  const timelineIndex = doc ? timelineSteps.indexOf(
    doc.status === "FOUND" ? "Captured"
    : doc.status === "DELIVERED" ? "Delivered"
    : doc.status === "PICKED_UP" ? "Picked Up"
    : "Captured"
  ) : -1;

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
          {/* Info card */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Document Info</CardTitle>
              <div className="flex items-center gap-2">
                <StatusBadge status={doc.status} />
                {user?.role === "FINDER" && (
                  <Button variant="ghost" size="icon" onClick={() => setEditing((e) => !e)} aria-label="Edit document">
                    {editing ? <X className="h-4 w-4" /> : <Edit2 className="h-4 w-4" />}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-[var(--muted-fg)]">Type</p><p className="font-medium">{doc.docType.replace(/_/g, " ")}</p></div>
                <div><p className="text-[var(--muted-fg)]">Number</p><p className="font-mono font-medium">{doc.documentNo.slice(0, 2)}****{doc.documentNo.slice(-3)}</p></div>
              </div>

              <AnimatePresence>
                {editing && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="border-t border-[var(--border)] pt-4 flex flex-col gap-3">
                      <p className="text-sm font-medium">Edit Details</p>
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="editDocNo">Document Number</Label>
                        <Input id="editDocNo" value={editFields.documentNo ?? ""} onChange={(e) => setEditFields((f) => ({ ...f, documentNo: e.target.value }))} />
                      </div>
                      <Button size="sm" className="w-fit" onClick={() => editMutation.mutate({ docNo: doc.documentNo, data: editFields })} disabled={editMutation.isPending}>
                        {editMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader><CardTitle>Status Timeline</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                {timelineSteps.map((s, i) => (
                  <div key={s} className="flex items-center gap-1 flex-1">
                    <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs shrink-0 ${i <= timelineIndex ? "bg-[#16a34a] text-white" : "bg-[var(--border)] text-[var(--muted-fg)]"}`}>
                      {i + 1}
                    </div>
                    <span className="text-xs hidden sm:block text-[var(--muted-fg)]">{s}</span>
                    {i < timelineSteps.length - 1 && <div className={`h-px flex-1 ${i < timelineIndex ? "bg-[#16a34a]" : "bg-[var(--border)]"}`} />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Drop-off map */}
          {location && (
            <Card>
              <CardHeader><CardTitle>Drop-off Location</CardTitle></CardHeader>
              <CardContent>
                <LocationMap latitude={location.latitude} longitude={location.longitude} description={location.description} />
                {location.description && <p className="text-sm text-[var(--muted-fg)] mt-2"><MapPin className="h-3 w-3 inline mr-1" />{location.description}</p>}
              </CardContent>
            </Card>
          )}

          {/* Actions */}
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
