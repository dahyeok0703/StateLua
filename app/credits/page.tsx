"use client";

import { useEffect, useState } from "react";
import {
  chargeCredits,
  ensureInitialized,
  getCredits,
  getLedger,
} from "@/lib/store";
import type { CreditLedger } from "@/lib/types";
import { CREDIT_PACKS } from "@/lib/credits";
import { Coins, Info } from "lucide-react";
import { cn, formatCredits } from "@/lib/utils";

export default function CreditsPage() {
  const [credits, setCredits] = useState(0);
  const [ledger, setLedger] = useState<CreditLedger[]>([]);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    ensureInitialized();
    const refresh = () => {
      setCredits(getCredits());
      setLedger(getLedger());
    };
    refresh();
    window.addEventListener("statelua:update", refresh);
    return () => window.removeEventListener("statelua:update", refresh);
  }, []);

  function mockCharge(packId: string) {
    const pack = CREDIT_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    chargeCredits(pack.credits, `${pack.name} 충전 (Mock)`);
    setInfo(`${pack.name} ${formatCredits(pack.credits)} 충전 완료 (데모 모드)`);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="card p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="text-sm text-ink-soft">현재 보유 루아 크레딧</div>
          <div className="text-3xl font-bold text-accent flex items-center gap-2 mt-1">
            <Coins className="w-7 h-7" />
            {formatCredits(credits)}
          </div>
        </div>
        <div className="flex items-start gap-2 max-w-md text-xs text-ink-dim bg-warn/10 border border-warn/30 rounded-md p-2.5">
          <Info className="w-4 h-4 text-warn shrink-0 mt-0.5" />
          현재 결제는 데모 모드입니다. 실제 결제 연동 전까지 크레딧은 테스트 용도로만 사용됩니다.
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-3">루아 크레딧 충전 상품</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {CREDIT_PACKS.map((p) => (
            <div key={p.id} className="card p-4 space-y-3 hover:border-accent/40 transition-colors">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-ink">{p.name}</div>
                {p.tag && <span className="badge-accent">{p.tag}</span>}
              </div>
              <div className="text-2xl font-bold text-accent">
                {p.credits.toLocaleString()}C
              </div>
              <div className="text-ink-soft text-sm">
                {p.priceKRW.toLocaleString()}원
              </div>
              <button className="btn-outline w-full" onClick={() => mockCharge(p.id)}>
                Mock 충전
              </button>
            </div>
          ))}
        </div>
      </div>

      {info && <div className="card p-3 text-sm text-info">{info}</div>}

      <div>
        <h2 className="text-xl font-semibold mb-3">최근 사용 내역</h2>
        <div className="card divide-y divide-bg-border">
          {ledger.length === 0 && (
            <div className="p-4 text-sm text-ink-dim">아직 거래 내역이 없습니다.</div>
          )}
          {ledger.slice(0, 30).map((l) => (
            <div key={l.id} className="flex items-center justify-between p-3 text-sm">
              <div>
                <div className="text-ink">{l.description}</div>
                <div className="text-xs text-ink-dim">
                  {new Date(l.created_at).toLocaleString("ko-KR")}
                </div>
              </div>
              <div className="text-right">
                <div
                  className={cn(
                    "font-semibold",
                    l.type === "spend" ? "text-danger" : l.type === "charge" ? "text-accent" : "text-info"
                  )}
                >
                  {l.type === "spend" ? "-" : "+"}
                  {formatCredits(l.amount)}
                </div>
                <div className="text-xs text-ink-dim">잔액 {formatCredits(l.balance_after)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
