"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { FileText, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAuthStore } from "@/store/auth";
import { deleteSelf } from "@/lib/services";

const profileSchema = z.object({
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(10, "Invalid phone").optional().or(z.literal("")),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Required"),
  newPassword: z.string().min(8, "Min 8 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type ProfileData = z.infer<typeof profileSchema>;
type PasswordData = z.infer<typeof passwordSchema>;

const roleVariant: Record<string, "admin" | "finder" | "seeker"> = {
  ADMIN: "admin", FINDER: "finder", SEEKER: "seeker",
};

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const profileForm = useForm<ProfileData>({ resolver: zodResolver(profileSchema) });
  const passwordForm = useForm<PasswordData>({ resolver: zodResolver(passwordSchema) });

  const onSaveProfile = async () => { toast.success("Profile updated."); };
  const onChangePassword = async () => { toast.success("Password changed."); passwordForm.reset(); };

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

      {/* Avatar + identity */}
      <Card>
        <CardContent className="p-6 flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#16a34a] text-white text-2xl font-bold">
              {user?.username?.[0]?.toUpperCase() ?? "U"}
            </div>
            <button
              className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-raised)] transition-colors"
              aria-label="Upload avatar"
            >
              <Upload className="h-3 w-3 text-[var(--muted-fg)]" />
            </button>
          </div>
          <div>
            <p className="text-xl font-semibold">{user?.username}</p>
            {user?.role && <Badge variant={roleVariant[user.role] ?? "default"} className="mt-1">{user.role}</Badge>}
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { label: "Documents Captured", value: "—", icon: Upload },
          { label: "Documents Requested", value: "—", icon: FileText },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="p-4 flex items-center gap-3">
              <Icon className="h-5 w-5 text-[#16a34a]" />
              <div>
                <p className="text-xl font-bold">{value}</p>
                <p className="text-xs text-[var(--muted-fg)]">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit details */}
      <Card>
        <CardHeader><CardTitle>Edit Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="your@email.com" {...profileForm.register("email")} />
              {profileForm.formState.errors.email && <p className="text-xs text-[#dc2626]">{profileForm.formState.errors.email.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" type="tel" placeholder="+254700000000" {...profileForm.register("phone")} />
              {profileForm.formState.errors.phone && <p className="text-xs text-[#dc2626]">{profileForm.formState.errors.phone.message}</p>}
            </div>
            <Button type="submit" disabled={profileForm.formState.isSubmitting} className="w-fit">
              {profileForm.formState.isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Change password */}
      <Card>
        <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input id="currentPassword" type="password" placeholder="••••••••" {...passwordForm.register("currentPassword")} />
              {passwordForm.formState.errors.currentPassword && <p className="text-xs text-[#dc2626]">{passwordForm.formState.errors.currentPassword.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="newPassword">New Password</Label>
              <Input id="newPassword" type="password" placeholder="••••••••" {...passwordForm.register("newPassword")} />
              {passwordForm.formState.errors.newPassword && <p className="text-xs text-[#dc2626]">{passwordForm.formState.errors.newPassword.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input id="confirmPassword" type="password" placeholder="••••••••" {...passwordForm.register("confirmPassword")} />
              {passwordForm.formState.errors.confirmPassword && <p className="text-xs text-[#dc2626]">{passwordForm.formState.errors.confirmPassword.message}</p>}
            </div>
            <Button type="submit" disabled={passwordForm.formState.isSubmitting} className="w-fit">
              {passwordForm.formState.isSubmitting ? "Updating..." : "Update Password"}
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
            <p className="text-xs text-[var(--muted-fg)]">Permanently remove your account and all data.</p>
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
