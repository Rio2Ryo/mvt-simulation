/**
 * KPI Summary Dashboard — v6 Product-Based
 * Design: Data Observatory — Glowing numbers, mono font, grid cards
 */
import { useSimulation } from "@/contexts/SimulationContext";
import {
  formatNumber, formatPrice, formatPercent,
  TOTAL_SUPPLY, INITIAL_PRICE,
} from "@/lib/simulation";
import {
  Flame, Coins, TrendingUp, Factory, Droplets,
  Leaf, Dna, Zap, Package, Fish, Wheat, DollarSign,
} from "lucide-react";
import { motion } from "framer-motion";

interface KpiCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon: React.ReactNode;
  color: "green" | "red" | "blue" | "amber" | "purple" | "cyan" | "pink" | "lime";
}

const colorMap = {
  green: {
    bg: "from-emerald-500/10 to-emerald-500/5",
    border: "border-emerald-500/20",
    text: "text-emerald-400",
    glow: "drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]",
  },
  red: {
    bg: "from-red-500/10 to-red-500/5",
    border: "border-red-500/20",
    text: "text-red-400",
    glow: "drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]",
  },
  blue: {
    bg: "from-blue-500/10 to-blue-500/5",
    border: "border-blue-500/20",
    text: "text-blue-400",
    glow: "drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]",
  },
  amber: {
    bg: "from-amber-500/10 to-amber-500/5",
    border: "border-amber-500/20",
    text: "text-amber-400",
    glow: "drop-shadow-[0_0_8px_rgba(245,158,11,0.3)]",
  },
  purple: {
    bg: "from-violet-500/10 to-violet-500/5",
    border: "border-violet-500/20",
    text: "text-violet-400",
    glow: "drop-shadow-[0_0_8px_rgba(139,92,246,0.3)]",
  },
  cyan: {
    bg: "from-cyan-500/10 to-cyan-500/5",
    border: "border-cyan-500/20",
    text: "text-cyan-400",
    glow: "drop-shadow-[0_0_8px_rgba(6,182,212,0.3)]",
  },
  pink: {
    bg: "from-pink-500/10 to-pink-500/5",
    border: "border-pink-500/20",
    text: "text-pink-400",
    glow: "drop-shadow-[0_0_8px_rgba(236,72,153,0.3)]",
  },
  lime: {
    bg: "from-lime-500/10 to-lime-500/5",
    border: "border-lime-500/20",
    text: "text-lime-400",
    glow: "drop-shadow-[0_0_8px_rgba(132,204,22,0.3)]",
  },
};

function KpiCard({ label, value, subValue, icon, color }: KpiCardProps) {
  const c = colorMap[color];
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-lg border ${c.border} bg-gradient-to-br ${c.bg} p-3`}
    >
      <div className="flex items-start justify-between mb-1.5">
        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider leading-tight">
          {label}
        </span>
        <div className={`${c.text} ${c.glow}`}>{icon}</div>
      </div>
      <div className={`font-mono text-lg font-bold ${c.text} tabular-nums leading-none`}>
        {value}
      </div>
      {subValue && (
        <p className="text-[10px] text-muted-foreground/70 mt-1 font-mono tabular-nums">
          {subValue}
        </p>
      )}
    </motion.div>
  );
}

export default function KpiSummary() {
  const { results, freshCutRecommendations, params } = useSimulation();
  const latest = results[results.length - 1];

  if (!latest) return null;

  const priceMultiple = latest.theoreticalPrice / INITIAL_PRICE;
  const highConfFC = freshCutRecommendations.filter(r => r.confidence === "high").length;
  const totalProductRevenue = latest.mazavegeRevenue + latest.mazavegeFishRevenue + latest.mazavegeFeedRevenue;

  return (
    <div className="space-y-2">
      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-2">
        <KpiCard
          label="流動トークン"
          value={formatNumber(latest.liquidTokens, 1)}
          subValue={`流動性 ${formatPercent(latest.liquidityPct)}`}
          icon={<Coins className="w-4 h-4" />}
          color="green"
        />
        <KpiCard
          label="累積バーン"
          value={formatNumber(latest.cumulativeBurn, 1)}
          subValue={`総供給の ${formatPercent(latest.cumulativeBurnPct)}`}
          icon={<Flame className="w-4 h-4" />}
          color="red"
        />
        <KpiCard
          label="ロック残量"
          value={formatNumber(latest.totalLocked, 1)}
          subValue={`${formatPercent((latest.totalLocked / TOTAL_SUPPLY) * 100)} ロック中`}
          icon={<Droplets className="w-4 h-4" />}
          color="blue"
        />
        <KpiCard
          label="理論価格"
          value={formatPrice(latest.theoreticalPrice)}
          subValue={`${priceMultiple.toFixed(1)}x 初期$${INITIAL_PRICE}`}
          icon={<TrendingUp className="w-4 h-4" />}
          color="amber"
        />
        <KpiCard
          label="カーボンBurn"
          value={formatNumber(latest.carbonBurn)}
          subValue={`CO₂ ${formatNumber(latest.carbonCreditsGenerated, 1)}t`}
          icon={<Leaf className="w-4 h-4" />}
          color="green"
        />
        <KpiCard
          label="プロテインBurn"
          value={formatNumber(latest.proteinBurn)}
          subValue={`含有率 ${params.proteinContentPct}%`}
          icon={<Dna className="w-4 h-4" />}
          color="pink"
        />
        <KpiCard
          label="SEF稼働"
          value={`${latest.activeSefUnits.toLocaleString()}台`}
          subValue={`+${params.monthlySefBuild}台/月`}
          icon={<Factory className="w-4 h-4" />}
          color="cyan"
        />
        <KpiCard
          label="FC推奨"
          value={`${highConfFC}件`}
          subValue={`全${freshCutRecommendations.length}件中 高確信`}
          icon={<Zap className="w-4 h-4" />}
          color="purple"
        />
      </div>

      {/* Product KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard
          label="マザベジ消費"
          value={formatNumber(latest.mazavegeConsumed) + "kg"}
          subValue={`売上 $${formatNumber(latest.mazavegeRevenue)}`}
          icon={<Package className="w-4 h-4" />}
          color="green"
        />
        <KpiCard
          label="フィッシュ消費"
          value={formatNumber(latest.mazavegeFishConsumed) + "kg"}
          subValue={`売上 $${formatNumber(latest.mazavegeFishRevenue)}`}
          icon={<Fish className="w-4 h-4" />}
          color="blue"
        />
        <KpiCard
          label="餌消費"
          value={formatNumber(latest.mazavegeFeedConsumed) + "kg"}
          subValue={`売上 $${formatNumber(latest.mazavegeFeedRevenue)}`}
          icon={<Wheat className="w-4 h-4" />}
          color="amber"
        />
        <KpiCard
          label="総売上"
          value={"$" + formatNumber(latest.monthlyRevenue)}
          subValue={`MVT決済 $${formatNumber(latest.mvtRevenue)}`}
          icon={<DollarSign className="w-4 h-4" />}
          color="lime"
        />
      </div>
    </div>
  );
}
