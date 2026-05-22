"use client";

import { X } from "lucide-react";
import { useEffect } from "react";

export function Drawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-40 flex flex-col">
      <div
        className="flex-1 bg-black/55 backdrop-blur-sm animate-fade-up"
        onClick={onClose}
      />
      <div className="bg-bg-card border-t border-bg-border rounded-t-[28px] max-h-[78%] flex flex-col shadow-frame animate-fade-up">
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="w-10 h-1 rounded-full bg-bg-border mx-auto absolute left-0 right-0 top-2" />
          <h3 className="text-sm font-semibold text-ink mt-2">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-pill bg-bg-soft border border-bg-border text-ink-soft hover:text-ink flex items-center justify-center"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-6">{children}</div>
      </div>
    </div>
  );
}
