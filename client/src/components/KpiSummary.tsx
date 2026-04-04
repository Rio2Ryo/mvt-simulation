import React from "react";
import { Package, Fish, Wheat, DollarSign, Flame, Leaf, Zap, TrendingUp, Lock, Droplets } from "lucide-react";
import { MonthlyData, formatNumber, formatPrice, formatPercent } from "../lib/simulation";

interface Props {
  current: MonthlyData;
  final: MonthlyData;
}

function KpiCard({
  label, value, sub, icon, color = "blue",
}: {
  label: string; value: string; sub?: string; icon: React.ReactNode;
  color?: "blue" | "green" | "amber" | "red" | "purple" | "cyan" | "lime";
}) {
  const colorMap: Record<string, string> = {
    blue: "border-blue-500 bg-blue-950/40",
    green: "border-green-500 bg-green-950/40",
    amber: "border-amber-500 bg-amber-950/40",
    red: "border-red-500 bg-red-950/40",
    purple: "border-purple-500 bg-purple-950/40",
    cyan: "border-cyan-500 bg-cyan-950/40",
    lime: "border-lime-500 bg-lime-950/40",
  };
  const textMap: Record<string, string> = {
    blue: "text-blue-300", green: "text-green-300", amber: "text-amber-300",
    red: "text-red-300", purple: "text-purple-300", cyan: "text-cyan-300", lime: "text-lime-300",
  };
  const iconMap: Record<string, string> = {
    blue: "text-blue-400", green: "text-green-400", amber: "text-amber-400",
    red: "text-red-400", purple: "text-purple-400", cyan: "text-cyan-400", lime: "text-lime-400",
  };
  return (
    <div className={`border rounded-lg p-3 ${colorMap[color]}`}>
      <div className={`mb-1 ${iconMap[color]}`}>{icon}</div>
      <div className={`text-lg font-bold font-mono ${textMap[color]}`}>{value}</div>
      <div className="text-xs text-gray-400 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
    </div>
  );
}

export function KpiSummary({ current, final }: Props) {
  return (
    <div className="space-y-4">
      {/* 価格・流動性 */}
      <div>
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">価格・流動性</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <KpiCard
            label="現在の理論価格" value={formatPrice(current.theoreticalPrice)}
            sub={`初期比 ×${(current.theoreticalPrice).toFixed(2)}`}
            icon={<TrendingUp size={16} />} color="blue"
          />
          <KpiCard
            label="流動トークン" value={formatNumber(current.liquidTokens, 1)}
            sub={`流動性 ${formatPercent(current.liquidityPct)}`}
            icon={<Droplets size={16} />} color="cyan"
          />
          <KpiCard
            label="ロック済みトークン" value={formatNumber(current.totalLocked, 1)}
            sub="ロックアップ残量"
            icon={<Lock size={16} />} color="purple"
          />
          <KpiCard
            label="累積バーン率" value={formatPercent(current.cumulativeBurnPct)}
            sub={`${formatNumber(current.cumulativeBurn, 1)} MVT消滅`}
            icon={<Flame size={16} />} color="red"
          />
        </div>
      </div>

      {/* 製品フロー */}
      <div>
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">製品フロー (今月)</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <KpiCard
            label="マザベジ消費量" value={formatNumber(current.mazavegeConsumed, 1) + " kg"}
            sub={`生産 ${formatNumber(current.mazavegeProduced, 1)} kg`}
            icon={<Package size={16} />} color="green"
          />
          <KpiCard
            label="フィッシュ消費量" value={formatNumber(current.mazavegeFishConsumed, 1) + " kg"}
            sub={`生産 ${formatNumber(current.mazavegeFishProduced, 1)} kg`}
            icon={<Fish size={16} />} color="blue"
          />
          <KpiCard
            label="餌消費量" value={formatNumber(current.mazavegeFeedConsumed, 1) + " kg"}
            sub={`生産 ${formatNumber(current.mazavegeFeedProduced, 1)} kg`}
            icon={<Wheat size={16} />} color="amber"
          />
          <KpiCard
            label="総売上" value={"$" + formatNumber(current.monthlyRevenue, 1)}
            sub={`MVT決済 $${formatNumber(current.mvtRevenue, 1)}`}
            icon={<DollarSign size={16} />} color="lime"
          />
        </div>
      </div>

      {/* SEF・クレジット */}
      <div>
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">SEF・クレジット (今月)</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <KpiCard
            label="稼働SEF台数" value={formatNumber(current.activeSefUnits) + " 台"}
            sub={`月間生産 ${formatNumber(current.monthlyProduction, 0)} kg`}
            icon={<Zap size={16} />} color="cyan"
          />
          <KpiCard
            label="カーボンクレジット" value={formatNumber(current.carbonCreditsGenerated, 1) + " t"}
            sub={`バーン ${formatNumber(current.carbonBurn, 0)} MVT`}
            icon={<Leaf size={16} />} color="green"
          />
          <KpiCard
            label="プロテインクレジット" value={"$" + formatNumber(current.mazavegeProteinCredit + current.mazavegeFishProteinCredit + current.mazavegeFeedProteinCredit, 1)}
            sub={`バーン ${formatNumber(current.proteinBurn, 0)} MVT`}
            icon={<Package size={16} />} color="amber"
          />
          <KpiCard
            label="月次バーン率" value={formatPercent(current.monthlyBurnRate)}
            sub={`純デフレ ${formatPercent(current.netDeflationRate)}`}
            icon={<Flame size={16} />} color="red"
          />
        </div>
      </div>

      {/* 最終予測 */}
      <div>
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">最終月予測 (月{final.month})</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <KpiCard
            label="最終理論価格" value={formatPrice(final.theoreticalPrice)}
            sub={`初期比 ×${final.theoreticalPrice.toFixed(0)}`}
            icon={<TrendingUp size={16} />} color="blue"
          />
          <KpiCard
            label="最終累積バーン" value={formatPercent(final.cumulativeBurnPct)}
            sub={formatNumber(final.cumulativeBurn, 1) + " MVT"}
            icon={<Flame size={16} />} color="red"
          />
          <KpiCard
            label="最終稼働SEF" value={formatNumber(final.activeSefUnits) + " 台"}
            sub={`月産 ${formatNumber(final.monthlyProduction, 0)} kg`}
            icon={<Zap size={16} />} color="cyan"
          />
          <KpiCard
            label="最終月売上" value={"$" + formatNumber(final.monthlyRevenue, 1)}
            sub={`MVT決済 $${formatNumber(final.mvtRevenue, 1)}`}
            icon={<DollarSign size={16} />} color="lime"
          />
        </div>
      </div>
    </div>
  );
}
