import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#16a34a]/10 text-[#16a34a]",
        found: "bg-[#16a34a]/10 text-[#16a34a]",
        pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
        delivered: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        returned: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
        picked_up: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
        lost: "bg-[#dc2626]/10 text-[#dc2626]",
        admin: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
        finder: "bg-[#16a34a]/10 text-[#16a34a]",
        seeker: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
