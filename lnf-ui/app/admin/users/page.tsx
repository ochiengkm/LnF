"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search, Trash2, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteUser, registerAdmin } from "@/lib/services";

// Placeholder data — replace with real API query
const mockUsers = [
  { id: 1, username: "alice", email: "alice@example.com", role: "FINDER", joined: "2024-01-15" },
  { id: 2, username: "bob", email: "bob@example.com", role: "SEEKER", joined: "2024-02-20" },
  { id: 3, username: "carol", email: "carol@example.com", role: "ADMIN", joined: "2024-03-01" },
];

const roleVariant: Record<string, "admin" | "finder" | "seeker"> = {
  ADMIN: "admin", FINDER: "finder", SEEKER: "seeker",
};

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: (username: string) => deleteUser(username),
    onSuccess: () => { toast.success("User deleted."); setDeleteTarget(null); qc.invalidateQueries({ queryKey: ["admin-users"] }); },
    onError: () => toast.error("Failed to delete user."),
  });

  const filtered = mockUsers.filter(
    (u) => u.username.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Users</h1>
        <Button size="sm"><UserPlus className="h-4 w-4" />Register Admin</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717a]" />
            <Input className="pl-9" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search users" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#e4e4e7] dark:border-[#27272a]">
                  {["Username", "Email", "Role", "Joined", ""].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-medium text-[#71717a]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="border-b border-[#e4e4e7] dark:border-[#27272a] hover:bg-[#f4f4f5] dark:hover:bg-[#18181b] transition-colors">
                    <td className="px-4 py-3 font-medium">{u.username}</td>
                    <td className="px-4 py-3 text-[#71717a]">{u.email}</td>
                    <td className="px-4 py-3"><Badge variant={roleVariant[u.role] ?? "default"}>{u.role}</Badge></td>
                    <td className="px-4 py-3 text-[#71717a]">{u.joined}</td>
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
            {filtered.length === 0 && (
              <p className="text-center py-8 text-[#71717a] text-sm">No users found.</p>
            )}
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
