import React, { useState } from "react";
import { Package, Fish, Wheat, ChevronDown, ChevronRight } from "lucide-react";
import { PRODUCT_CARBON_FACTOR, PRODUCT_PROTEIN_VALUE, CARBON_CREDIT_RATIO, PROTEIN_CREDIT_RATIO } from "../lib/simulation";

interface SectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function Section({ title, children, defaultOpen = false }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-700 rounded mb-2">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold text-gray-200 bg-gray-800 hover:bg-gray-750 rounded"
      >
        <span>{title}</span>
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {open && <div className="px-3 py-3 text-xs text-gray-300 space-y-2 bg-gray-900 rounded-b">{children}</div>}
    </div>
  );
}

function Formula({ label, formula, note }: { label: string; formula: string; note?: string }) {
  return (
    <div className="mb-2">
      <div className="text-gray-400 mb-0.5">{label}</div>
      <div className="font-mono bg-gray-800 rounded px-2 py-1 text-green-300 text-xs leading-relaxed">{formula}</div>
      {note && <div className="text-gray-500 mt-0.5 text-xs">{note}</div>}
    </div>
  );
}

export function FormulaPanel() {
  return (
    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-y-auto h-full text-sm">
      <h2 className="text-base font-bold text-white mb-4">数式・設計仕様</h2>

      {/* 製品フロー */}
      <Section title="製品フロー (v6)" defaultOpen>
        <p className="text-gray-400 mb-2">SEFが生産した藻類バイオマスを3製品に配分し、消費→売上→クレジットへ変換します。</p>
        <Formula
          label="製品生産量"
          formula={`mazavegeProduced    = monthlyProduction × mazavegeAllocPct%
mazavegeFishProduced = monthlyProduction × mazavegeFishAllocPct%
mazavegeFeedProduced = monthlyProduction × (100 - mazavege% - fish%)%`}
        />
        <Formula
          label="製品消費量"
          formula={`mazavegeConsumed    = mazavegeProduced    × mazavegeConsumptionPct%
mazavegeFishConsumed = mazavegeFishProduced × fishConsumptionPct%
mazavegeFeedConsumed = mazavegeFeedProduced × feedConsumptionPct%`}
        />
        <Formula
          label="製品別売上"
          formula={`mazavegeRevenue    = mazavegeConsumed    × mazavegeUnitPrice
mazavegeFishRevenue = mazavegeFishConsumed × fishUnitPrice
mazavegeFeedRevenue = mazavegeFeedConsumed × feedUnitPrice
totalRevenue        = (mazavege + fish + feed) × growthMultiplier`}
        />
        <div className="mt-2 p-2 bg-gray-800 rounded text-xs text-gray-400">
          <div className="font-semibold text-gray-300 mb-1">製品別係数</div>
          <div className="grid grid-cols-3 gap-1">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1"><Package size={10} /><span>マザベジ</span></div>
              <div className="text-green-300">カーボン ×{PRODUCT_CARBON_FACTOR.mazavege}</div>
              <div className="text-amber-300">プロテイン ×{PRODUCT_PROTEIN_VALUE.mazavege}</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1"><Fish size={10} /><span>フィッシュ</span></div>
              <div className="text-green-300">カーボン ×{PRODUCT_CARBON_FACTOR.mazavegeFish}</div>
              <div className="text-amber-300">プロテイン ×{PRODUCT_PROTEIN_VALUE.mazavegeFish}</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1"><Wheat size={10} /><span>餌</span></div>
              <div className="text-green-300">カーボン ×{PRODUCT_CARBON_FACTOR.mazavegeFeed}</div>
              <div className="text-amber-300">プロテイン ×{PRODUCT_PROTEIN_VALUE.mazavegeFeed}</div>
            </div>
          </div>
        </div>
      </Section>

      {/* カーボンクレジット */}
      <Section title="カーボンクレジット (製品別)" defaultOpen>
        <p className="text-gray-400 mb-2">製品ごとに異なるカーボン係数を適用し、CO₂固定量からMVTをバーンします。</p>
        <Formula
          label="製品別カーボンクレジット (トン)"
          formula={`mazavegeCarbonTons    = (mazavegeConsumed    × co2Rate × ${PRODUCT_CARBON_FACTOR.mazavege}) / 1000
mazavegeFishCarbonTons = (mazavegeFishConsumed × co2Rate × ${PRODUCT_CARBON_FACTOR.mazavegeFish}) / 1000
mazavegeFeedCarbonTons = (mazavegeFeedConsumed × co2Rate × ${PRODUCT_CARBON_FACTOR.mazavegeFeed}) / 1000`}
          note="co2Rate = co2AbsorptionRate (デフォルト 1.83 kg/kg)"
        />
        <Formula
          label="カーボンバーン"
          formula={`totalCarbonValue = (mazavegeTons + fishTons + feedTons) × co2MarketPrice
carbonBurn       = floor(totalCarbonValue / (currentPrice × ${CARBON_CREDIT_RATIO}))`}
          note={`カーボンクレジット比率: ${CARBON_CREDIT_RATIO} — 売上の${CARBON_CREDIT_RATIO * 100}%相当をバーン`}
        />
      </Section>

      {/* プロテインクレジット */}
      <Section title="プロテインクレジット (製品別)" defaultOpen>
        <p className="text-gray-400 mb-2">製品ごとに異なるプロテイン価値係数を適用します。マザベジは最高品質、餌は低品質。</p>
        <Formula
          label="製品別プロテインクレジット価値"
          formula={`mazavegeProteinValue    = mazavegeConsumed    × proteinRatio × ${PRODUCT_PROTEIN_VALUE.mazavege}
mazavegeFishProteinValue = mazavegeFishConsumed × proteinRatio × ${PRODUCT_PROTEIN_VALUE.mazavegeFish}
mazavegeFeedProteinValue = mazavegeFeedConsumed × proteinRatio × ${PRODUCT_PROTEIN_VALUE.mazavegeFeed}`}
          note="proteinRatio = proteinContentPct% (デフォルト 60%)"
        />
        <Formula
          label="プロテインバーン"
          formula={`totalProteinValue = mazavegeValue + fishValue + feedValue
proteinBurn       = floor(totalProteinValue / (currentPrice × ${PROTEIN_CREDIT_RATIO}))`}
          note={`プロテインクレジット比率: ${PROTEIN_CREDIT_RATIO} — 売上の${PROTEIN_CREDIT_RATIO * 100}%相当をバーン`}
        />
      </Section>

      {/* SEFクレジット */}
      <Section title="SEFクレジット">
        <Formula
          label="SEF設備クレジット"
          formula={`newSef         = min(monthlySefBuild, MAX_SEF - currentSef)
sefCreditValue = newSef × sefProductionKg × co2Rate / 1000 × co2Price × 0.1
sefCreditBurn  = floor(sefCreditValue / currentPrice)`}
          note="新設SEF1基あたり、月産能力×CO₂吸収×市場価格×10%をバーン"
        />
      </Section>

      {/* MVT決済バーン */}
      <Section title="MVT決済バーン">
        <Formula
          label="MVT決済バーン"
          formula={`mvtRevenue     = monthlyRevenue × mvtPaymentRatio%
mvtPaymentBurn = floor(mvtRevenue × 0.02 / currentPrice)`}
          note="MVT決済額の2%をバーン。決済普及率が高いほどデフレ圧力が増す"
        />
      </Section>

      {/* フレッシュカット */}
      <Section title="フレッシュカット判定">
        <Formula
          label="スコア計算"
          formula={`score  = min(30, (price/initial - 1) × 10)   // 価格上昇
       + min(25, cumulativeBurnPct × 5)           // バーン進捗
       + (activeSef / MAX_SEF) × 20               // SEF進捗
       + min(15, (monthsSinceLastFC - 12) × 1.5) // 経過時間
       + min(10, priceGrowthStreak × 2)           // 連続上昇`}
        />
        <Formula
          label="発動条件"
          formula={`score >= 70 && monthsSinceLastFC >= 6
suggestedReleasePct = min(5%, 1% + (score - 70) × 0.1%)`}
        />
      </Section>

      {/* リリース・価格 */}
      <Section title="リリース・価格モデル">
        <Formula
          label="流動性リリース"
          formula={`burnLinkedRelease = floor(totalBurn × releaseKFactor)
demandRelease     = max(0, liquidityConsumed - liquidTokens × 0.01)
liquidityReleased = min(burnLinkedRelease, max(demand, burnLinked × 0.5), totalLocked)`}
          note="k=0.3なら70%が永久消滅。デフレが確実に進行"
        />
        <Formula
          label="理論価格"
          formula={`supplyRatio    = INITIAL_LIQUIDITY / liquidTokens
theoreticalPrice = INITIAL_PRICE × supplyRatio^0.7`}
          note="流動トークンが減るほど価格が上昇する非線形モデル"
        />
      </Section>

      {/* 定数一覧 */}
      <Section title="定数一覧">
        <div className="grid grid-cols-2 gap-1 font-mono text-xs">
          <div className="text-gray-400">TOTAL_SUPPLY</div><div className="text-blue-300">10,000,000,000</div>
          <div className="text-gray-400">INITIAL_PRICE</div><div className="text-blue-300">$1.00</div>
          <div className="text-gray-400">INITIAL_LIQUIDITY</div><div className="text-blue-300">5,000,000</div>
          <div className="text-gray-400">MAX_SEF_UNITS</div><div className="text-blue-300">30,000</div>
          <div className="text-gray-400">CARBON_CREDIT_RATIO</div><div className="text-green-300">{CARBON_CREDIT_RATIO}</div>
          <div className="text-gray-400">PROTEIN_CREDIT_RATIO</div><div className="text-amber-300">{PROTEIN_CREDIT_RATIO}</div>
        </div>
      </Section>
    </div>
  );
}
