import { useState, type ReactNode } from "react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { cn } from "../lib/utils";

export type View = "payments" | "retries" | "settings";

const NAV: Array<{ id: View; label: string; icon: ReactNode }> = [
  {
    id: "payments",
    label: "Payments",
    icon: (
      <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="14" x="2" y="5" rx="2" />
        <line x1="2" x2="22" y1="10" y2="10" />
      </svg>
    ),
  },
  {
    id: "retries",
    label: "Retries",
    icon: (
      <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
        <path d="M8 16H3v5" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    icon: (
      <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
];

function NavList({
  view,
  onNavigate,
  failedCount,
  scheduledCount,
  onNavigateDone,
}: {
  view: View;
  onNavigate: (view: View) => void;
  failedCount: number;
  scheduledCount: number;
  onNavigateDone?: () => void;
}) {
  return (
    <nav aria-label="Primary">
      <p className="px-3 pb-2 text-xs font-semibold text-muted-foreground">Workspace</p>
      <ul className="space-y-1">
        {NAV.map((item) => {
          const active = view === item.id;
          const count = item.id === "payments" ? failedCount : item.id === "retries" ? scheduledCount : null;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  onNavigate(item.id);
                  onNavigateDone?.();
                }}
                className={cn(
                  "flex h-9 w-full items-center gap-2 rounded-lg px-3 text-sm transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active ? "bg-muted font-semibold text-foreground" : "text-foreground hover:bg-muted",
                )}
              >
                {item.icon}
                {item.label}
                {count !== null && count > 0 && (
                  <span className="ml-auto text-xs font-medium text-muted-foreground">{count}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Shell({
  view,
  onNavigate,
  failedCount,
  scheduledCount,
  onResetDemo,
  children,
}: {
  view: View;
  onNavigate: (view: View) => void;
  failedCount: number;
  scheduledCount: number;
  onResetDemo: () => void;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex h-screen flex-col">
      {/* Topbar: 48px, 1px bottom border */}
      <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 max-md:min-h-11 max-md:min-w-11 md:hidden"
        >
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
        </button>
        <p className="text-sm font-semibold">Ledgerline</p>
        <p className="hidden text-sm text-muted-foreground sm:block">Failed payments console</p>
        <div className="ml-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" aria-label="Account menu">
                Ops team
                <svg aria-hidden="true" className="size-4 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Signed in as ops@ledgerline.demo</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => onNavigate("settings")}>Go to Settings</DropdownMenuItem>
              <DropdownMenuItem onSelect={onResetDemo}>Reset demo data</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Sidebar: 240px, 1px right border, full nav at lg and above */}
        <aside className="hidden w-60 shrink-0 flex-col border-r px-3 py-4 lg:flex">
          <NavList
            view={view}
            onNavigate={onNavigate}
            failedCount={failedCount}
            scheduledCount={scheduledCount}
          />
          <p className="mt-auto px-3 text-xs leading-4 text-muted-foreground">
            Demo data only. No real payments are shown or retried.
          </p>
        </aside>

        {/* Collapsed icon rail, 768px to 1024px */}
        <aside className="hidden w-14 shrink-0 flex-col items-center gap-1 border-r py-4 md:flex lg:hidden">
          {NAV.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active ? "bg-muted text-foreground" : "text-foreground hover:bg-muted",
                )}
              >
                {item.icon}
              </button>
            );
          })}
        </aside>

        {/* Mobile drawer (primitive Dialog) below 768px */}
        <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DialogContent className="max-w-72 p-4">
            <DialogHeader>
              <DialogTitle>Ledgerline</DialogTitle>
              <DialogDescription>Failed payments console</DialogDescription>
            </DialogHeader>
            <NavList
              view={view}
              onNavigate={onNavigate}
              failedCount={failedCount}
              scheduledCount={scheduledCount}
              onNavigateDone={() => setDrawerOpen(false)}
            />
          </DialogContent>
        </Dialog>

        <main id="main-content" className="min-w-0 flex-1 overflow-y-auto">
          <div className="p-4">{children}</div>
        </main>
      </div>
    </div>
  );
}
