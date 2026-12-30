"use client";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, FileSearch } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DocumentCard } from "@/components/documents/document-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { findDocument } from "@/lib/services";
import type { DocumentType } from "@/types";
import Link from "next/link";

const docTypes: { value: DocumentType; label: string }[] = [
  { value: "NATIONAL_ID", label: "National ID" },
  { value: "PASSPORT", label: "Passport" },
  { value: "BIRTH_CERTIFICATE", label: "Birth Certificate" },
  { value: "EDUCATION_CERTIFICATE", label: "Education Certificate" },
  { value: "HEALTH_CARD", label: "Health Card" },
  { value: "OTHER", label: "Other" },
];

export default function DocumentsPage() {
  const [docType, setDocType] = useState<DocumentType>("NATIONAL_ID");
  const [docNo, setDocNo] = useState("");
  const [debouncedNo, setDebouncedNo] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedNo(docNo), 500);
    return () => clearTimeout(t);
  }, [docNo]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["document", docType, debouncedNo],
    queryFn: () => findDocument(docType, debouncedNo).then((r) => r.data),
    enabled: debouncedNo.length >= 3,
  });

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Search Documents</h1>
        <p className="text-[var(--muted-fg)] text-sm mt-1">Find a lost document by type and number</p>
      </div>

      <div className="flex gap-3">
        <Select value={docType} onValueChange={(v) => setDocType(v as DocumentType)}>
          <SelectTrigger className="w-48 shrink-0" aria-label="Document type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {docTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-fg)]" />
          <Input className="pl-9" placeholder="Enter document number..." value={docNo} onChange={(e) => setDocNo(e.target.value)} aria-label="Document number" />
        </div>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      )}

      {data && !isLoading && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <DocumentCard doc={data} />
          <div className="mt-3 flex justify-end">
            <Button asChild>
              <Link href={`/signup/seeker?docType=${data.docType}&documentNo=${data.documentNo}`}>
                Claim this document →
              </Link>
            </Button>
          </div>
        </motion.div>
      )}

      {isError && debouncedNo.length >= 3 && (
        <div className="flex flex-col items-center py-16 text-center text-[var(--muted-fg)]">
          <FileSearch className="h-12 w-12 mb-3 opacity-30" />
          <p className="font-medium text-[var(--foreground)]">No document found</p>
          <p className="text-sm mt-1">No results for &quot;{debouncedNo}&quot; in {docType.replace(/_/g, " ")}</p>
        </div>
      )}

      {!debouncedNo && (
        <div className="flex flex-col items-center py-16 text-center text-[var(--muted-fg)]">
          <Search className="h-12 w-12 mb-3 opacity-30" />
          <p className="font-medium text-[var(--foreground)]">Start searching</p>
          <p className="text-sm mt-1">Enter at least 3 characters of the document number</p>
          <Button variant="outline" className="mt-4" asChild>
            <Link href="/documents/capture">Found a document? Capture it</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
