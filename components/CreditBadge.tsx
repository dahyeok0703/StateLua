"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Coins } from "lucide-react";
import { ensureInitialized, getCredits } from "@/lib/store";
import { formatCredits } from "@/lib/utils";

export function CreditBadge({ asLink = true }: { asLink?: boolean }) {
  const [credits, setCredits] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    ensureInitialized();
    setMounted(true);
    setCredits(getCredits());
    const handler = () => setCredits(getCredits());
    window.addEventListener("simora:update", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("simora:update", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const content = (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill bg-lime/15 border border-lime/40 text-lime text-xs font-semibold">
      <Coins className="w-3.5 h-3.5" />
      {mounted ? formatCredits(credits) : "—"}
    </span>
  );

  if (!asLink) return content;
  return <Link href="/credits">{content}</Link>;
}
