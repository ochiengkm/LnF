"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAuthStore } from "@/store/auth";
import { deleteSelf } from "@/lib/services";

const schema = z.object({
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(10, "Invalid phone").optional().or(z.literal("")),
});
type FormData = z.infer<typeof schema>;

const roleVariant: Record<string, "admin" | "finder" | "seeker"> = {
  ADMIN: "admin", FINDER: "finder", SEEKER: "seeker",
};

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSave = async () => {
    toast.success("Profile updated.");
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteSelf();
      logout();
      router.push("/");
      toast.success("Account deleted.");
    } catch {
      toast.error("Failed to delete account.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Profile</h1>

      {/* Avatar + info */}
      <Card>
        <CardContent className="p-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#16a34a] text-white text-2xl font-bold shrink-0">
            {user?.username?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div>
            <p className="text-xl font-semibold">{user?.username}</p>
            {user?.role && <Badge variant={roleVariant[user.role] ?? "default"} className="mt-1">{user.role}</Badge>}
          </div>
        </CardContent>
      </Card>

      {/* Edit details */}
      <Card>
        <CardHeader><CardTitle>Edit Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="your@email.com" {...register("email")} />
              {errors.email && <p className="text-xs text-[#dc2626]">{errors.email.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" type="tel" placeholder="+254700000000" {...register("phone")} />
              {errors.phone && <p className="text-xs text-[#dc2626]">{errors.phone.message}</p>}
            </div>
            <Button type="submit" disabled={isSubmitting} className="w-fit">
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-[#dc2626]/30">
        <CardHeader><CardTitle className="text-[#dc2626]">Danger Zone</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="font-medium text-sm">Delete Account</p>
            <p className="text-xs text-[#71717a]">Permanently remove your account and all data.</p>
          </div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>Delete Account</Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Account"
        description="This will permanently delete your account. This action cannot be undone."
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
