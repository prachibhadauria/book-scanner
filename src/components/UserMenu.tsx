import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HiDotsVertical } from "react-icons/hi";
import { NAV_ICON_PILL, navControlState } from "./headerNav";

function formatEmailHint(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  if (local.length <= 2) return `${local[0] ?? ""}•••@${domain}`;
  return `${local.slice(0, 2)}•••@${domain}`;
}

const MENU_ITEM =
  "flex w-full items-center px-4 py-2.5 text-left text-sm font-medium text-slate-900 transition hover:bg-slate-100";

type UserMenuProps = {
  email: string;
  libraryCount: number;
  currentView: "scan" | "library";
  onGoToScan: () => void;
  onGoToLibrary: () => void;
  onSignOut: () => void;
};

export function UserMenu({
  email,
  libraryCount,
  currentView,
  onGoToScan,
  onGoToLibrary,
  onSignOut,
}: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelStyle, setPanelStyle] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;

    function updatePosition() {
      const rect = triggerRef.current!.getBoundingClientRect();
      const panelWidth = panelRef.current?.offsetWidth ?? 224;
      setPanelStyle({
        top: rect.bottom + 6,
        left: Math.max(8, rect.right - panelWidth),
      });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        rootRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const initial = (email[0] ?? "?").toUpperCase();

  const panel =
    open &&
    createPortal(
      <div
        ref={panelRef}
        role="menu"
        style={{ top: panelStyle.top, left: panelStyle.left }}
        className="fixed z-[200] w-[14rem] overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl shadow-slate-300/50"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">Account</p>
            <p className="truncate text-sm text-slate-600" title={email}>
              {formatEmailHint(email)}
            </p>
          </div>
        </div>

        <div className="py-1">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onGoToScan();
              setOpen(false);
            }}
            className={`${MENU_ITEM} ${
              currentView === "scan" ? "bg-slate-100" : "bg-white"
            }`}
          >
            Scan
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onGoToLibrary();
              setOpen(false);
            }}
            className={`${MENU_ITEM} justify-between ${
              currentView === "library" ? "bg-slate-100" : "bg-white"
            }`}
          >
            <span>My library</span>
            {libraryCount > 0 && (
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">
                {libraryCount}
              </span>
            )}
          </button>
        </div>

        <div className="border-t border-slate-100 py-1">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              void onSignOut();
            }}
            className={`${MENU_ITEM} text-rose-600 hover:bg-rose-50`}
          >
            Sign out
          </button>
        </div>
      </div>,
      document.body
    );

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`${NAV_ICON_PILL} ${navControlState(open)}`}
      >
        <HiDotsVertical className="h-4 w-4 shrink-0 text-white" aria-hidden />
      </button>
      {panel}
    </div>
  );
}
