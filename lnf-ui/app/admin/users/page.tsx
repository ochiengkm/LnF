"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search, Trash2, UserPlus, ChevronUp, ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteUser } from "@/lib/services";

const mockUsers = [
  { id: 1, username: "alice", email: "alice@example.com", role: "FINDER", joined: "2024-01-15" },
  { id: 2, username: "bob", email: "bob@example.com", role: "SEEKER", joined: "2024-02-20" },
  { id: 3, username: "carol", email: "carol@example.com", role: "ADMIN", joined: "2024-03-01" },
  { id: 4, username: "david", email: "david@example.com", role: "FINDER", joined: "2024-03-10" },
  { id: 5, username: "eve", email: "eve@example.com", role: "SEEKER", joined: "2024-04-05" },
  { id: 6, username: "frank", email: "frank@example.com", role: "FINDER", joined: "2024-04-20" },
];

const roleVariant: Record<string, "admin" | "finder" | "seeker"> = {
  ADMIN: "admin", FINDER: "finder", SEEKER: "seeker",
};

type SortKey = "username" | "email" | "role" | "joined";
const PAGE_SIZE = 4;

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("joined");
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const deleteMutation = useMutation({
    mutationFn: (username: string) => deleteUser(username),
    onSuccess: () => { toast.success("User deleted."); setDeleteTarget(null); qc.invalidateQueries({ queryKey: ["admin-users"] }); },
    onError: () => toast.error("Failed to delete user."),
  });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((a) => !a);
    else { setSortKey(key); setSortAsc(true); }
    setPage(1);
  };

  const filtered = mockUsers
    .filter((u) => u.username.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col
      ? sortAsc ? <ChevronUp className="h-3 w-3 inline ml-1" /> : <ChevronDown className="h-3 w-3 inline ml-1" />
      : <ChevronDown className="h-3 w-3 inline ml-1 opacity-30" />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Users</h1>
        <Button size="sm"><UserPlus className="h-4 w-4" />Register Admin</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-fg)]" />
            <Input className="pl-9" placeholder="Search users..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} aria-label="Search users" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  {(["username", "email", "role", "joined"] as SortKey[]).map((col) => (
                    <th key={col} className="px-4 py-3 text-left font-medium text-[var(--muted-fg)] cursor-pointer select-none hover:text-[var(--foreground)] transition-colors capitalize" onClick={() => handleSort(col)}>
                      {col} <SortIcon col={col} />
                    </th>
                  ))}
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {paginated.map((u) => (
                  <tr key={u.id} className="border-b border-[var(--border)] hover:bg-[var(--surface-raised)] transition-colors">
                    <td className="px-4 py-3 font-medium">{u.username}</td>
                    <td className="px-4 py-3 text-[var(--muted-fg)]">{u.email}</td>
                    <td className="px-4 py-3"><Badge variant={roleVariant[u.role] ?? "default"}>{u.role}</Badge></td>
                    <td className="px-4 py-3 text-[var(--muted-fg)]">{u.joined}</td>
                    <td className="px-4 py-3">
                      {u.role !== "ADMIN" && (
                        <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(u.username)} aria-label={`Delete ${u.username}`}>
                          <Trash2 className="h-4 w-4 text-[#dc2626]" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {paginated.length === 0 && (
              <p className="text-center py-8 text-[var(--muted-fg)] text-sm">No users found.</p>
            )}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--border)]">
            <p className="text-xs text-[var(--muted-fg)]">
              {filtered.length === 0 ? "0" : `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, filtered.length)}`} of {filtered.length}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>Previous</Button>
              <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page === totalPages}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete User"
        description={`Are you sure you want to delete "${deleteTarget}"? This cannot be undone.`}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
