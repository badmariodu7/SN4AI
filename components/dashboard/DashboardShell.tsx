"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoR } from "@/components/LogoR";
import {
  LayoutDashboard,
  ClipboardList,
  FileQuestion,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { UserMenu } from "@/components/dashboard/UserMenu";
import { ThemeToggle } from "@/components/theme-toggle";

const navItems = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/dashboard/evaluations", label: "Évaluations", icon: ClipboardList },
  {
    href: "/dashboard/question-bank",
    label: "Banque de questions",
    icon: FileQuestion,
  },
];

export interface DashboardShellProps {
  user: { name?: string | null; email?: string | null; image?: string | null };
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = (
    <nav className="flex flex-col gap-1">
      {navItems.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={() => setSheetOpen(false)}
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
              ? "bg-primary/10 text-primary"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="flex h-14 items-center gap-2 border-b border-slate-200 px-4">
          <LogoR size={28} />
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            RStatEval
          </span>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{navLinks}</div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden text-slate-600"
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SheetHeader className="p-4 border-b border-slate-200">
                <SheetTitle className="flex items-center gap-2 text-left">
                  <LogoR size={24} />
                  RStatEval
                </SheetTitle>
              </SheetHeader>
              <div className="p-4">{navLinks}</div>
            </SheetContent>
          </Sheet>
          <div className="hidden lg:flex items-center gap-2 text-sm font-medium text-slate-900">
            <LogoR size={24} />
            RStatEval
          </div>
          <div className="flex-1" />
          <ThemeToggle />
          <UserMenu user={user} />
        </header>
        <main className="flex-1 container p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
