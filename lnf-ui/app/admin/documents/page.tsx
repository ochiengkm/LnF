"use client";
import { useState } from "react";
import { Search, Trash2, Download } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/documents/status-badge";
import type { DocumentStatus, DocumentType } from "@/types";

// Placeholder data
const mockDocs = [
  { id: 1, documentNo: "12345678", docType: "NATIONAL_ID" as DocumentType, status: "FOUND" as DocumentStatus, finderUsername: "alice", createdAt: "2024-06-01" },
  { id: 2, documentNo: "A1234567", docType: "PASSPORT" as DocumentType, status: "DELIVERED" as DocumentStatus, finderUsername: "bob", createdAt: "2024-06-05" },
  { id: 3, documentNo: "BC98765", docType: "BIRTH_CERTIFICATE" as DocumentType, status: "PICKED_UP" as DocumentStatus, finderUsername: "carol", createdAt: "2024-06-10" },
];

const statusOptions: DocumentStatus[] = ["FOUND", "PENDING", "DELIVERED", "RETURNED", "PICKED_UP", "LOST"];

export default function AdminDocumentsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selected, setSelected] = useState<number[]>([]);

  const filtered = mockDocs.filter((d) => {
    const matchSearch = d.documentNo.includes(search) || d.finderUsername.includes(search);
    const matchStatus = statusFilter === "ALL" || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const toggleSelect = (id: number) =>
    setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);

  const exportCSV = () => {
    const rows = [["ID", "Document No", "Type", "Status", "Finder", "Date"], ...filtered.map((d) => [d.id, d.documentNo, d.docType, d.status, d.finderUsername, d.createdAt])];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "documents.csv"; a.click();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Documents</h1>
        <Button variant="outline" size="sm" onClick={exportCSV}><Download className="h-4 w-4" />Export CSV</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717a]" />
              <Input className="pl-9" placeholder="Search by number or finder..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36" aria-label="Filter by status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                {statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {selected.length > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-sm text-[#71717a]">{selected.length} selected</span>
              <Button variant="danger" size="sm" onClick={() => setSelected([])}><Trash2 className="h-3 w-3" />Delete Selected</Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#e4e4e7] dark:border-[#27272a]">
                  <th className="px-4 py-3 w-8"><input type="checkbox" onChange={(e) => setSelected(e.target.checked ? filtered.map((d) => d.id) : [])} /></th>
                  {["Doc No", "Type", "Status", "Finder", "Date"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-medium text-[#71717a]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id} className="border-b border-[#e4e4e7] dark:border-[#27272a] hover:bg-[#f4f4f5] dark:hover:bg-[#18181b] transition-colors">
                    <td className="px-4 py-3"><input type="checkbox" checked={selected.includes(d.id)} onChange={() => toggleSelect(d.id)} /></td>
                    <td className="px-4 py-3 font-mono font-medium">{d.documentNo}</td>
                    <td className="px-4 py-3 text-[#71717a]">{d.docType.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                    <td className="px-4 py-3 text-[#71717a]">{d.finderUsername}</td>
                    <td className="px-4 py-3 text-[#71717a]">{d.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="text-center py-8 text-[#71717a] text-sm">No documents found.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
