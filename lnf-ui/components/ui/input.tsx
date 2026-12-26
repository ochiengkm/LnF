import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-lg border border-[#e4e4e7] bg-transparent px-3 py-2 text-sm placeholder:text-[#71717a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#27272a]",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
