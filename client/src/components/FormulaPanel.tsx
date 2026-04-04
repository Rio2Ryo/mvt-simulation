/**
 * Formula Reference Panel — v6 Product-Based
 * Shows the mathematical models behind the simulation
 */
import { useSimulation } from "@/contexts/SimulationContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  INITIAL_PRICE, INITIAL_LIQUIDITY, TOTAL_SUPPLY,
  CARBON_CREDIT_RATIO, PROTEIN_CREDIT_RATIO,
  PRODUCT_CARBON_FACTOR, PRODUCT_PROTEIN_VALUE,
  getMazavegeFeedAllocPct,
  formatNumber,
} from "@/lib/simulation";

export default function FormulaPanel() {
  const { params } = useSimulation();
  const [open, setOpen] = useState(false);

  const feedAllocPct = getMazavegeFeedAllocPct(params);
  const monthlyProd = params.initialSefUnits * params.sefProductionKg;

  // 製品別生産量
  const mazavegeProd = monthlyProd * (params.mazavegeAllocPct / 100);
  const fishProd = monthlyProd * (params.mazavegeFishAllocPct / 100);
  const feedProd = monthlyProd * (feedAllocPct / 100);

  // 製品別消費量
  const mazavegeConsumed = mazavegeProd * (params.mazavegeConsumptionPct / 100);
  const fishConsumed = fishProd * (params.mazavegeFishConsumptionPct / 100);
  const feedConsumed = feedProd * (params.mazavegeFeedConsumptionPct / 100);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="w-full rounded-lg border border-border/50 bg-card/30 p-3 flex items-center justify-between hover:bg-card/50 transition-colors">
        <span className="text-xs font-semibold text-foreground">数式リファレンス（v6 製品ベース）</span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="border border-t-0 border-border/50 rounded-b-lg bg-card/20 p-4 space-y-4">
          {/* Fixed Values */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-semibold text-primary uppercase tracking-wider flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              固定値
            </h4>
            <div className="font-mono text-[11px] text-muted-foreground bg-background/50 rounded p-2 space-y-1">
              <p>初期価格 = <span className="text-primary">${INITIAL_PRICE}</span></p>
              <p>初期流動性 = <span className="text-primary">{formatNumber(INITIAL_LIQUIDITY)}枚</span></p>
              <p>総発行枚数 = <span className="text-primary">{formatNumber(TOTAL_SUPPLY)}枚</span></p>
              <p>クレジット配分 = カーボン <span className="text-emerald-400">{CARBON_CREDIT_RATIO}</span> / プロテイン <span className="text-pink-400">{PROTEIN_CREDIT_RATIO}</span></p>
            </div>
          </div>

          {/* Product Flow */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              製品フロー（SEF → 製品 → 消費 → クレジット）
            </h4>
            <div className="font-mono text-[11px] text-muted-foreground bg-background/50 rounded p-2 space-y-1">
              <p>月間総生産量 = SEF台数 × 1基あたり生産量</p>
              <p className="text-primary">{params.initialSefUnits} × {formatNumber(params.sefProductionKg)}kg = {formatNumber(monthlyProd)}kg/月</p>
              <p className="mt-1">┣ マザベジ: {params.mazavegeAllocPct}% → {formatNumber(mazavegeProd)}kg → 消費{params.mazavegeConsumptionPct}% → <span className="text-emerald-400">{formatNumber(mazavegeConsumed)}kg</span></p>
              <p>┣ フィッシュ: {params.mazavegeFishAllocPct}% → {formatNumber(fishProd)}kg → 消費{params.mazavegeFishConsumptionPct}% → <span className="text-blue-400">{formatNumber(fishConsumed)}kg</span></p>
              <p>┗ 餌: {feedAllocPct}% → {formatNumber(feedProd)}kg → 消費{params.mazavegeFeedConsumptionPct}% → <span className="text-amber-400">{formatNumber(feedConsumed)}kg</span></p>
            </div>
          </div>

          {/* Carbon Credit */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              カーボンクレジット バーン
            </h4>
            <div className="font-mono text-[11px] text-muted-foreground bg-background/50 rounded p-2 space-y-1">
              <p>カーボンCr(t) = 消費kg × CO₂吸収率 × 製品係数 / 1000</p>
              <p>┣ マザベジ: ×{PRODUCT_CARBON_FACTOR.mazavege}（直接消費）</p>
              <p>┣ フィッシュ: ×{PRODUCT_CARBON_FACTOR.mazavegeFish}（飼料変換効率考慮）</p>
              <p>┗ 餌: ×{PRODUCT_CARBON_FACTOR.mazavegeFeed}（間接消費割引）</p>
              <p className="mt-1">カーボンバーン = Σ(Cr × CO₂市場価格) / (MVT価格 × {CARBON_CREDIT_RATIO})</p>
            </div>
          </div>

          {/* Protein Credit */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-semibold text-pink-400 uppercase tracking-wider flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />
              プロテインクレジット バーン
            </h4>
            <div className="font-mono text-[11px] text-muted-foreground bg-background/50 rounded p-2 space-y-1">
              <p>プロテインCr($) = 消費kg × タンパク質含有率 × 製品別単価</p>
              <p>┣ マザベジ: ${PRODUCT_PROTEIN_VALUE.mazavege}/kg protein（高付加価値食品）</p>
              <p>┣ フィッシュ: ${PRODUCT_PROTEIN_VALUE.mazavegeFish}/kg protein（魚由来）</p>
              <p>┗ 餌: ${PRODUCT_PROTEIN_VALUE.mazavegeFeed}/kg protein（飼料）</p>
              <p className="mt-1">プロテインバーン = Σ(Cr) / (MVT価格 × {PROTEIN_CREDIT_RATIO})</p>
            </div>
          </div>

          {/* SEF Credit */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              SEFクレジット バーン
            </h4>
            <div className="font-mono text-[11px] text-muted-foreground bg-background/50 rounded p-2 space-y-1">
              <p>SEFクレジット = 新規SEF台数 × SEF1基あたりの生産能力価値</p>
              <p className="text-primary">月間{params.monthlySefBuild}台 × {formatNumber(params.sefProductionKg)}kg = 能力追加</p>
            </div>
          </div>

          {/* Liquidity */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              流動性（自動算出）
            </h4>
            <div className="font-mono text-[11px] text-muted-foreground bg-background/50 rounded p-2 space-y-1">
              <p>消費 = MVT決済額 / MVT価格</p>
              <p>解放 R ≤ k × B（k = {params.releaseKFactor}）</p>
              <p className="text-primary">バーン量Bの{(params.releaseKFactor * 100).toFixed(0)}%まで解放 → {((1 - params.releaseKFactor) * 100).toFixed(0)}%永久消滅</p>
            </div>
          </div>

          {/* Price Model */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              価格モデル
            </h4>
            <div className="font-mono text-[11px] text-muted-foreground bg-background/50 rounded p-2 space-y-1">
              <p>理論価格 = 初期価格 × (初期流動量 / 現在流動量)^0.7</p>
              <p className="text-primary">${INITIAL_PRICE} × ({formatNumber(INITIAL_LIQUIDITY)} / 流動トークン)^0.7</p>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
