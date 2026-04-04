/**
 * Parameter Panel v6 — Product-Based Controls
 *
 * 新セクション:
 *  - 製品配分（マザベジ/マザベジフィッシュ/マザベジ餌）
 *  - 製品消費率
 *  - 製品単価
 */
import { useSimulation } from "@/contexts/SimulationContext";
import { Slider } from "@/components/ui/slider";
import {
  PERIOD_PRESETS,
  DEFAULT_PARAMS,
  PARAM_RECOMMENDATIONS,
  INITIAL_PRICE,
  INITIAL_LIQUIDITY,
  TOTAL_SUPPLY,
  CARBON_CREDIT_RATIO,
  PROTEIN_CREDIT_RATIO,
  PRODUCT_CARBON_FACTOR,
  PRODUCT_PROTEIN_VALUE,
  getMazavegeFeedAllocPct,
  formatNumber,
  type SimulationParams,
} from "@/lib/simulation";
import {
  Factory, TrendingUp, Globe, Leaf, Settings, Info,
  ChevronDown, RotateCcw, Beaker, DollarSign, Percent,
  Package, Fish, Wheat, ShoppingCart, Tag,
} from "lucide-react";
import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

// ===== Slider Row Component =====
function ParamSlider({ config, value, onChange }: {
  config: {
    key: keyof SimulationParams;
    label: string;
    min: number;
    max: number;
    step: number;
    unit: string;
    icon: React.ReactNode;
  };
  value: number;
  onChange: (v: number) => void;
}) {
  const [showReason, setShowReason] = useState(false);
  const rec = PARAM_RECOMMENDATIONS[config.key];
  const isDefault = value === DEFAULT_PARAMS[config.key];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">{config.icon}</span>
          <label className="text-xs font-medium text-foreground">{config.label}</label>
          {rec && (
            <button
              onClick={() => setShowReason(!showReason)}
              className="text-muted-foreground hover:text-primary transition-colors"
              title="推奨理由を表示"
            >
              <Info className="w-3 h-3" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-mono text-primary font-semibold">
            {typeof value === "number" && value >= 1000
              ? formatNumber(value)
              : value}
            {config.unit && <span className="text-muted-foreground ml-0.5">{config.unit}</span>}
          </span>
          {!isDefault && (
            <button
              onClick={() => onChange(DEFAULT_PARAMS[config.key] as number)}
              className="text-[9px] px-1 py-0.5 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              title="推奨値に戻す"
            >
              推奨値
            </button>
          )}
        </div>
      </div>
      <Slider
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={config.min}
        max={config.max}
        step={config.step}
        className="w-full"
      />
      <AnimatePresence>
        {showReason && rec && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="text-[10px] text-muted-foreground bg-accent/30 rounded p-2 border border-border/30">
              <div className="font-medium text-primary mb-0.5">{rec.reason}</div>
              <div>{rec.rationale}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ===== Section Component =====
function Section({ title, icon, children, defaultOpen = true, borderColor = "border-border/40" }: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  borderColor?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={cn("border rounded-lg overflow-hidden", borderColor)}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 bg-accent/20 hover:bg-accent/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-xs font-semibold text-foreground">{title}</span>
        </div>
        <ChevronDown className={cn("w-3.5 h-3.5 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3 space-y-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ===== Allocation Bar Component =====
function AllocationBar({ mazavege, fish, feed }: { mazavege: number; fish: number; feed: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex h-3 rounded-full overflow-hidden border border-border/30">
        <div
          className="bg-emerald-500 transition-all duration-300"
          style={{ width: `${mazavege}%` }}
          title={`マザベジ: ${mazavege}%`}
        />
        <div
          className="bg-blue-500 transition-all duration-300"
          style={{ width: `${fish}%` }}
          title={`フィッシュ: ${fish}%`}
        />
        <div
          className="bg-amber-500 transition-all duration-300"
          style={{ width: `${feed}%` }}
          title={`餌: ${feed}%`}
        />
      </div>
      <div className="flex justify-between text-[9px] text-muted-foreground font-mono">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
          マザベジ {mazavege}%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
          フィッシュ {fish}%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
          餌 {feed}%
        </span>
      </div>
    </div>
  );
}

// ===== Main Component =====
export default function ParameterPanel() {
  const { params, updateParam, resetParams } = useSimulation();

  const feedAllocPct = getMazavegeFeedAllocPct(params);

  const handleChange = useCallback(
    (key: keyof SimulationParams) => (value: number) => {
      updateParam(key, value);
    },
    [updateParam]
  );

  // 配分率の変更時、合計100%を保つ
  const handleMazavegeAlloc = useCallback((value: number) => {
    const maxAllowed = 100 - params.mazavegeFishAllocPct;
    const clamped = Math.min(value, maxAllowed);
    updateParam("mazavegeAllocPct", clamped);
  }, [params.mazavegeFishAllocPct, updateParam]);

  const handleFishAlloc = useCallback((value: number) => {
    const maxAllowed = 100 - params.mazavegeAllocPct;
    const clamped = Math.min(value, maxAllowed);
    updateParam("mazavegeFishAllocPct", clamped);
  }, [params.mazavegeAllocPct, updateParam]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Settings className="w-4 h-4 text-primary" />
          市場入力パラメータ
        </h2>
        <button
          onClick={resetParams}
          className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary transition-colors px-2 py-1 rounded hover:bg-accent/30"
        >
          <RotateCcw className="w-3 h-3" />
          全てリセット
        </button>
      </div>

      {/* Fixed Values Display */}
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
        <h3 className="text-[10px] font-semibold text-primary uppercase tracking-wider">固定値（変更不可）</h3>
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div>
            <span className="text-muted-foreground">初期価格</span>
            <span className="block font-mono font-semibold text-foreground">${INITIAL_PRICE}</span>
          </div>
          <div>
            <span className="text-muted-foreground">初期流動性</span>
            <span className="block font-mono font-semibold text-foreground">{formatNumber(INITIAL_LIQUIDITY)}枚</span>
          </div>
          <div>
            <span className="text-muted-foreground">総発行枚数</span>
            <span className="block font-mono font-semibold text-foreground">{formatNumber(TOTAL_SUPPLY)}枚</span>
          </div>
          <div>
            <span className="text-muted-foreground">クレジット配分</span>
            <span className="block font-mono font-semibold text-foreground">
              C:{CARBON_CREDIT_RATIO} / P:{PROTEIN_CREDIT_RATIO}
            </span>
          </div>
        </div>
      </div>

      {/* Period Filter Buttons */}
      <div>
        <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          シミュレーション期間
        </h3>
        <div className="flex gap-1">
          {PERIOD_PRESETS.map((preset) => (
            <button
              key={preset.shortLabel}
              onClick={() => updateParam("simulationMonths", preset.months)}
              className={cn(
                "flex-1 py-1.5 rounded-md text-[10px] font-mono font-semibold transition-all",
                params.simulationMonths === preset.months
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "bg-accent/30 text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              )}
            >
              {preset.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* SEF Section */}
      <Section
        title="SEF（養殖施設）"
        icon={<Factory className="w-3.5 h-3.5 text-cyan-400" />}
        borderColor="border-cyan-500/20"
      >
        <ParamSlider
          config={{
            key: "initialSefUnits",
            label: "初期SEF台数",
            min: 1, max: 1000, step: 1,
            unit: "台",
            icon: <Factory className="w-3 h-3" />,
          }}
          value={params.initialSefUnits}
          onChange={handleChange("initialSefUnits")}
        />
        <ParamSlider
          config={{
            key: "monthlySefBuild",
            label: "月間SEF建設数",
            min: 0, max: 100, step: 1,
            unit: "台/月",
            icon: <TrendingUp className="w-3 h-3" />,
          }}
          value={params.monthlySefBuild}
          onChange={handleChange("monthlySefBuild")}
        />
        <ParamSlider
          config={{
            key: "sefProductionKg",
            label: "SEF1基あたり月間生産量",
            min: 100, max: 10000, step: 100,
            unit: "kg",
            icon: <Beaker className="w-3 h-3" />,
          }}
          value={params.sefProductionKg}
          onChange={handleChange("sefProductionKg")}
        />
      </Section>

      {/* ===== 製品配分セクション (NEW) ===== */}
      <Section
        title="製品配分"
        icon={<Package className="w-3.5 h-3.5 text-emerald-400" />}
        borderColor="border-emerald-500/20"
      >
        {/* Allocation Bar */}
        <AllocationBar mazavege={params.mazavegeAllocPct} fish={params.mazavegeFishAllocPct} feed={feedAllocPct} />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <label className="text-xs font-medium text-foreground">マザベジ配分率</label>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-semibold">
              {params.mazavegeAllocPct}<span className="text-muted-foreground ml-0.5">%</span>
            </span>
          </div>
          <Slider
            value={[params.mazavegeAllocPct]}
            onValueChange={([v]) => handleMazavegeAlloc(v)}
            min={0}
            max={100}
            step={1}
            className="w-full"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <label className="text-xs font-medium text-foreground">マザベジフィッシュ配分率</label>
            </div>
            <span className="text-xs font-mono text-blue-400 font-semibold">
              {params.mazavegeFishAllocPct}<span className="text-muted-foreground ml-0.5">%</span>
            </span>
          </div>
          <Slider
            value={[params.mazavegeFishAllocPct]}
            onValueChange={([v]) => handleFishAlloc(v)}
            min={0}
            max={100}
            step={1}
            className="w-full"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <label className="text-xs font-medium text-foreground">マザベジ餌配分率</label>
            </div>
            <span className="text-xs font-mono text-amber-400 font-semibold">
              {feedAllocPct}<span className="text-muted-foreground ml-0.5">%</span>
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground bg-accent/20 rounded p-1.5">
            自動算出: 100% - マザベジ({params.mazavegeAllocPct}%) - フィッシュ({params.mazavegeFishAllocPct}%) = {feedAllocPct}%
          </div>
        </div>

        {/* クレジット係数の表示 */}
        <div className="text-[10px] text-muted-foreground bg-primary/5 rounded p-2 border border-primary/10 space-y-1">
          <div className="font-semibold text-primary text-[9px] uppercase tracking-wider">製品別クレジット係数</div>
          <div className="grid grid-cols-3 gap-1 text-center">
            <div>
              <div className="font-mono text-emerald-400">C: ×{PRODUCT_CARBON_FACTOR.mazavege}</div>
              <div className="font-mono text-pink-400">P: ${PRODUCT_PROTEIN_VALUE.mazavege}/kg</div>
            </div>
            <div>
              <div className="font-mono text-emerald-400">C: ×{PRODUCT_CARBON_FACTOR.mazavegeFish}</div>
              <div className="font-mono text-pink-400">P: ${PRODUCT_PROTEIN_VALUE.mazavegeFish}/kg</div>
            </div>
            <div>
              <div className="font-mono text-emerald-400">C: ×{PRODUCT_CARBON_FACTOR.mazavegeFeed}</div>
              <div className="font-mono text-pink-400">P: ${PRODUCT_PROTEIN_VALUE.mazavegeFeed}/kg</div>
            </div>
          </div>
        </div>
      </Section>

      {/* ===== 製品消費率セクション (NEW) ===== */}
      <Section
        title="製品消費率"
        icon={<ShoppingCart className="w-3.5 h-3.5 text-violet-400" />}
        borderColor="border-violet-500/20"
      >
        <ParamSlider
          config={{
            key: "mazavegeConsumptionPct",
            label: "マザベジ消費率",
            min: 10, max: 100, step: 1,
            unit: "%",
            icon: <Package className="w-3 h-3" />,
          }}
          value={params.mazavegeConsumptionPct}
          onChange={handleChange("mazavegeConsumptionPct")}
        />
        <ParamSlider
          config={{
            key: "mazavegeFishConsumptionPct",
            label: "マザベジフィッシュ消費率",
            min: 10, max: 100, step: 1,
            unit: "%",
            icon: <Fish className="w-3 h-3" />,
          }}
          value={params.mazavegeFishConsumptionPct}
          onChange={handleChange("mazavegeFishConsumptionPct")}
        />
        <ParamSlider
          config={{
            key: "mazavegeFeedConsumptionPct",
            label: "マザベジ餌消費率",
            min: 10, max: 100, step: 1,
            unit: "%",
            icon: <Wheat className="w-3 h-3" />,
          }}
          value={params.mazavegeFeedConsumptionPct}
          onChange={handleChange("mazavegeFeedConsumptionPct")}
        />
        <div className="text-[10px] text-muted-foreground bg-accent/20 rounded p-2">
          消費された分だけクレジットが発行されます。未消費分は在庫としてクレジット発行の対象外です。
        </div>
      </Section>

      {/* ===== 製品単価セクション (NEW) ===== */}
      <Section
        title="製品単価"
        icon={<Tag className="w-3.5 h-3.5 text-amber-400" />}
        borderColor="border-amber-500/20"
      >
        <ParamSlider
          config={{
            key: "mazavegeUnitPrice",
            label: "マザベジ単価",
            min: 1, max: 50, step: 0.5,
            unit: "USD/kg",
            icon: <Package className="w-3 h-3" />,
          }}
          value={params.mazavegeUnitPrice}
          onChange={handleChange("mazavegeUnitPrice")}
        />
        <ParamSlider
          config={{
            key: "mazavegeFishUnitPrice",
            label: "マザベジフィッシュ単価",
            min: 1, max: 30, step: 0.5,
            unit: "USD/kg",
            icon: <Fish className="w-3 h-3" />,
          }}
          value={params.mazavegeFishUnitPrice}
          onChange={handleChange("mazavegeFishUnitPrice")}
        />
        <ParamSlider
          config={{
            key: "mazavegeFeedUnitPrice",
            label: "マザベジ餌単価",
            min: 0.5, max: 15, step: 0.5,
            unit: "USD/kg",
            icon: <Wheat className="w-3 h-3" />,
          }}
          value={params.mazavegeFeedUnitPrice}
          onChange={handleChange("mazavegeFeedUnitPrice")}
        />
      </Section>

      {/* Revenue Section (simplified - now derived from products) */}
      <Section
        title="売上・決済"
        icon={<DollarSign className="w-3.5 h-3.5 text-amber-400" />}
        borderColor="border-amber-500/20"
        defaultOpen={false}
      >
        <ParamSlider
          config={{
            key: "mvtPaymentRatio",
            label: "MVT決済比率",
            min: 0, max: 100, step: 1,
            unit: "%",
            icon: <Percent className="w-3 h-3" />,
          }}
          value={params.mvtPaymentRatio}
          onChange={handleChange("mvtPaymentRatio")}
        />
        <ParamSlider
          config={{
            key: "revenueGrowthRate",
            label: "月間売上成長率",
            min: 0, max: 20, step: 0.5,
            unit: "%",
            icon: <TrendingUp className="w-3 h-3" />,
          }}
          value={params.revenueGrowthRate}
          onChange={handleChange("revenueGrowthRate")}
        />
        <div className="text-[10px] text-muted-foreground bg-accent/20 rounded p-2">
          月間売上は製品消費量 × 単価から自動算出されます。成長率により毎月の売上が増加します。
        </div>
      </Section>

      {/* Market Environment */}
      <Section
        title="市場環境"
        icon={<Globe className="w-3.5 h-3.5 text-emerald-400" />}
        borderColor="border-emerald-500/20"
        defaultOpen={false}
      >
        <ParamSlider
          config={{
            key: "co2MarketPrice",
            label: "CO₂クレジット市場価格",
            min: 1, max: 200, step: 1,
            unit: "USD/トン",
            icon: <Globe className="w-3 h-3" />,
          }}
          value={params.co2MarketPrice}
          onChange={handleChange("co2MarketPrice")}
        />
      </Section>

      {/* Algae Characteristics */}
      <Section
        title="藻類特性"
        icon={<Leaf className="w-3.5 h-3.5 text-green-400" />}
        borderColor="border-green-500/20"
        defaultOpen={false}
      >
        <ParamSlider
          config={{
            key: "co2AbsorptionRate",
            label: "CO₂吸収効率",
            min: 0.5, max: 3.0, step: 0.01,
            unit: "kg/kg",
            icon: <Leaf className="w-3 h-3" />,
          }}
          value={params.co2AbsorptionRate}
          onChange={handleChange("co2AbsorptionRate")}
        />
        <ParamSlider
          config={{
            key: "proteinContentPct",
            label: "タンパク質含有率",
            min: 30, max: 80, step: 1,
            unit: "%",
            icon: <Beaker className="w-3 h-3" />,
          }}
          value={params.proteinContentPct}
          onChange={handleChange("proteinContentPct")}
        />
      </Section>

      {/* Burn-Release Constraint */}
      <Section
        title="バーン連動解放制約"
        icon={<Settings className="w-3.5 h-3.5 text-red-400" />}
        borderColor="border-red-500/20"
        defaultOpen={false}
      >
        <ParamSlider
          config={{
            key: "releaseKFactor",
            label: "解放係数 k",
            min: 0.05, max: 0.9, step: 0.05,
            unit: "",
            icon: <Settings className="w-3 h-3" />,
          }}
          value={params.releaseKFactor}
          onChange={handleChange("releaseKFactor")}
        />
        <div className="text-[10px] text-muted-foreground bg-accent/20 rounded p-2">
          <span className="font-mono">R ≤ k × B</span> — バーン量Bに対して最大{((params.releaseKFactor) * 100).toFixed(0)}%まで流動性を解放。
          残り{((1 - params.releaseKFactor) * 100).toFixed(0)}%は永久消滅します。
        </div>
      </Section>
    </div>
  );
}
