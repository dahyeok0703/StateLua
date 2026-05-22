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
import { Coins, Info, Plus } from "lucide-react";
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
    window.addEventListener("simora:update", refresh);
    return () => window.removeEventListener("simora:update", refresh);
  }, []);

  function mockCharge(packId: string) {
    const pack = CREDIT_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    chargeCredits(pack.credits, `${pack.name} 충전 (Mock)`);
    setInfo(`${pack.name} ${formatCredits(pack.credits)} 충전 완료 (데모 모드)`);
  }

  return (
    <div className="px-5 pt-3 pb-6 space-y-5">
      <header className="space-y-0.5 pt-1">
        <h1 className="text-xl font-bold">루아 크레딧</h1>
        <p className="text-xs text-ink-soft">
          Simora는 구독제 없이 필요한 만큼 루아 크레딧을 사용합니다.
        </p>
      </header>

      <div className="card-lg p-5 bg-gradient-to-br from-lime/10 via-bg-card to-bg-card border-lime/30 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-lime/15 blur-3xl rounded-full pointer-events-none" />
        <div className="relative">
          <div className="text-xs text-ink-soft inline-flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5 text-lime" />
            보유 크레딧
          </div>
          <div className="text-4xl font-bold text-lime mt-1.5">
            {formatCredits(credits)}
          </div>
          <div className="text-[11px] text-ink-dim mt-1">
            대화 모드와 출력량에 따라 소모 크레딧이 달라집니다.
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2 text-[11px] text-ink-dim bg-warn/10 border border-warn/30 rounded-2xl p-2.5">
        <Info className="w-3.5 h-3.5 text-warn shrink-0 mt-0.5" />
        현재 결제는 데모 모드입니다. 실제 결제 연동 전까지 크레딧은 테스트 용도로만 사용됩니다.
      </div>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold px-1">충전</h2>
        <div className="space-y-2">
          {CREDIT_PACKS.map((p) => (
            <div
              key={p.id}
              className="card-lg p-3.5 flex items-center gap-3 hover:border-lime/40 transition-colors"
            >
              <div className="avatar bg-lime/15 border border-lime/40 text-lime">
                <Coins className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-ink text-sm">{p.name}</span>
                  {p.tag && <span className="badge-accent">{p.tag}</span>}
                </div>
                <div className="text-xs text-ink-soft mt-0.5">
                  <span className="text-lime font-semibold">
                    {p.credits.toLocaleString()}C
                  </span>{" "}
                  · {p.priceKRW.toLocaleString()}원
                </div>
              </div>
              <button
                className="btn-primary text-xs px-3 py-2"
                onClick={() => mockCharge(p.id)}
              >
                <Plus className="w-3 h-3" />
                충전
              </button>
            </div>
          ))}
        </div>
      </section>

      {info && (
        <div className="card-soft p-3 text-xs text-lime border-lime/30">{info}</div>
      )}

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold px-1">사용 내역</h2>
        <div className="card-lg overflow-hidden">
          {ledger.length === 0 ? (
            <div className="p-5 text-xs text-ink-dim text-center">
              아직 거래 내역이 없습니다.
            </div>
          ) : (
            ledger.slice(0, 30).map((l, i) => (
              <div
                key={l.id}
                className={cn(
                  "flex items-center justify-between p-3 text-xs",
                  i !== 0 && "border-t border-bg-border"
                )}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <div className="text-ink truncate">{l.description}</div>
                  <div className="text-[10px] text-ink-dim mt-0.5">
                    {new Date(l.created_at).toLocaleString("ko-KR")}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div
                    className={cn(
                      "font-semibold",
                      l.type === "spend"
                        ? "text-danger"
                        : l.type === "charge"
                        ? "text-lime"
                        : "text-info"
                    )}
                  >
                    {l.type === "spend" ? "-" : "+"}
                    {formatCredits(l.amount)}
                  </div>
                  <div className="text-[10px] text-ink-dim mt-0.5">
                    잔액 {formatCredits(l.balance_after)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
