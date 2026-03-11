import Link from "next/link";
import { LogoR } from "@/components/LogoR";

export function SiteHeader() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14 border-b border-slate-200 bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
      <div className="container flex h-full items-center px-6">
        <Link href="/" className="flex items-center gap-2 text-sm font-medium tracking-tight text-slate-900">
          <LogoR size={28} />
          RStatEval
        </Link>
      </div>
    </nav>
  );
}
