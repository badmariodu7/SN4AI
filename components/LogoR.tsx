import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoRProps {
  className?: string;
  size?: number;
}

export function LogoR({ className, size = 40 }: LogoRProps) {
  return (
    <Image
      src="/logo-r.svg"
      alt="R Project"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      priority
    />
  );
}
