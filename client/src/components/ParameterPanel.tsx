import React from "react";
import { Package, Fish, Wheat, ShoppingCart, Tag, Info } from "lucide-react";
import {
  SimulationParams,
  DEFAULT_PARAMS,
  PARAM_RECOMMENDATIONS,
  PRODUCT_CARBON_FACTOR,
  PRODUCT_PROTEIN_VALUE,
  getMazavegeFeedAllocPct,
} from "../lib/simulation";

interface Props {
  params: SimulationParams;
  onChange: (params: SimulationParams) => void;
}

function SliderRow({
  label, value, min, max, step = 1, unit = "", icon,
  recommendKey, params,
  onChange,
}: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string;
  icon?: React.ReactNode; recommendKey?: string; params?: SimulationParams;
  onChange: (v: number) => void;
}) {
  const rec = recommendKey ? PARAM_RECOMMENDATIONS[recommendKey] : null;
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1 text-sm font-medium text-gray-200">
          {icon && <span className="text-gray-400">{icon}</span>}
          <span>{label}</span>
          {rec && (
            <span className="group relative cursor-help">
              <Info size={12} className="text-gray-500 hover:text-blue-400" />
              <div className="absolute left-0 bottom-5 z-50 w-64 bg-gray-800 border border-gray-600 rounded p-2 text-xs text-gray-300 hidden group-hover:block shadow-xl">
                <div className="font-semibold text-blue-300 mb-1">{rec.reason}</div>
                <div>{rec.rationale}</div>
              </div>
            </span>
          )}
        </div>
        <span className="text-sm font-mono text-blue-300">{value}{unit}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-gray-700 rounded appearance-none cursor-pointer accent-blue-500"
      />
    </div>
  );
}

function AllocationBar({ mazavege, fish, feed }: { mazavege: number; fish: number; feed: number }) {
  return (
    <div className="w-full h-5 flex rounded overflow-hidden mb-3 text-xs font-bold">
      <div
        style={{ width: `${mazavege}%` }}
        className="bg-green-500 flex items-center justify-center text-white transition-all duration-200"
      >
        {mazavege >= 10 ? `${mazavege}%` : ""}
      </div>
      <div
        style={{ width: `${fish}%` }}
        className="bg-blue-500 flex items-center justify-center text-white transition-all duration-200"
      >
        {fish >= 10 ? `${fish}%` : ""}
      </div>
      <div
        style={{ width: `${feed}%` }}
        className="bg-amber-500 flex items-center justify-center text-white transition-all duration-200"
      >
        {feed >= 10 ? `${feed}%` : ""}
      </div>
    </div>
  );
}

function SectionHeader({ title, color = "blue" }: { title: string; color?: string }) {
  const colorMap: Record<string, string> = {
    blue: "border-blue-500 text-blue-300",
    green: "border-green-500 text-green-300",
    amber: "border-amber-500 text-amber-300",
    purple: "border-purple-500 text-purple-300",
    cyan: "border-cyan-500 text-cyan-300",
  };
  return (
    <div className={`border-l-2 pl-2 mb-3 mt-4 text-xs font-semibold uppercase tracking-wider ${colorMap[color] ?? colorMap.blue}`}>
      {title}
    </div>
  );
}

export function ParameterPanel({ params, onChange }: Props) {
  const set = (key: keyof SimulationParams) => (v: number) =>
    onChange({ ...params, [key]: v });

  const feedAllocPct = getMazavegeFeedAllocPct(params);

  // 合計100%制約: mazavegeAllocPctを変更するとき、超過分をfish側で吸収
  const setMazavegeAlloc = (v: number) => {
    const maxAllowed = Math.max(0, 100 - params.mazavegeFishAllocPct);
    const clamped = Math.min(v, maxAllowed);
    onChange({ ...params, mazavegeAllocPct: clamped });
  };

  const setMazavegeFishAlloc = (v: number) => {
    const maxAllowed = Math.max(0, 100 - params.mazavegeAllocPct);
    const clamped = Math.min(v, maxAllowed);
    onChange({ ...params, mazavegeFishAllocPct: clamped });
  };

  return (
    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-y-auto h-full text-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-white">パラメータ設定</h2>
        <button
          onClick={() => onChange(DEFAULT_PARAMS)}
          className="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-300"
        >
          リセット
        </button>
      </div>

      {/* SEF設備 */}
      <SectionHeader title="SEF設備" color="cyan" />
      <SliderRow label="初期SEF台数" value={params.initialSefUnits} min={1} max={500} onChange={set("initialSefUnits")} unit="台" recommendKey="initialSefUnits" />
      <SliderRow label="月間SEF建設数" value={params.monthlySefBuild} min={0} max={100} onChange={set("monthlySefBuild")} unit="台/月" recommendKey="monthlySefBuild" />
      <SliderRow label="SEF生産量" value={params.sefProductionKg} min={100} max={10000} step={100} onChange={set("sefProductionKg")} unit="kg/月" recommendKey="sefProductionKg" />

      {/* 製品配分 */}
      <SectionHeader title="製品配分" color="green" />
      <div className="mb-2">
        <div className="flex gap-3 text-xs mb-1">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" />マザベジ</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />フィッシュ</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />餌</span>
        </div>
        <AllocationBar mazavege={params.mazavegeAllocPct} fish={params.mazavegeFishAllocPct} feed={feedAllocPct} />
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-sm font-medium text-gray-200">
            <Package size={13} className="text-green-400" />
            <span>マザベジ配分率</span>
          </div>
          <span className="text-sm font-mono text-green-300">{params.mazavegeAllocPct}%</span>
        </div>
        <input type="range" min={0} max={100} step={1} value={params.mazavegeAllocPct}
          onChange={(e) => setMazavegeAlloc(Number(e.target.value))}
          className="w-full h-1.5 bg-gray-700 rounded appearance-none cursor-pointer accent-green-500" />
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-sm font-medium text-gray-200">
            <Fish size={13} className="text-blue-400" />
            <span>フィッシュ配分率</span>
          </div>
          <span className="text-sm font-mono text-blue-300">{params.mazavegeFishAllocPct}%</span>
        </div>
        <input type="range" min={0} max={100} step={1} value={params.mazavegeFishAllocPct}
          onChange={(e) => setMazavegeFishAlloc(Number(e.target.value))}
          className="w-full h-1.5 bg-gray-700 rounded appearance-none cursor-pointer accent-blue-500" />
      </div>

      <div className="mb-3 flex items-center justify-between text-sm">
        <div className="flex items-center gap-1 text-gray-400">
          <Wheat size={13} className="text-amber-400" />
          <span>餌配分率 (自動算出)</span>
        </div>
        <span className="font-mono text-amber-300">{feedAllocPct}%</span>
      </div>

      {/* 製品消費率 */}
      <SectionHeader title="製品消費率" color="green" />
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-sm text-gray-200">
            <Package size={13} className="text-green-400" /><span>マザベジ消費率</span>
          </div>
          <span className="text-sm font-mono text-green-300">{params.mazavegeConsumptionPct}%</span>
        </div>
        <input type="range" min={50} max={100} step={1} value={params.mazavegeConsumptionPct}
          onChange={(e) => onChange({ ...params, mazavegeConsumptionPct: Number(e.target.value) })}
          className="w-full h-1.5 bg-gray-700 rounded appearance-none cursor-pointer accent-green-500" />
      </div>
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-sm text-gray-200">
            <Fish size={13} className="text-blue-400" /><span>フィッシュ消費率</span>
          </div>
          <span className="text-sm font-mono text-blue-300">{params.mazavegeFishConsumptionPct}%</span>
        </div>
        <input type="range" min={50} max={100} step={1} value={params.mazavegeFishConsumptionPct}
          onChange={(e) => onChange({ ...params, mazavegeFishConsumptionPct: Number(e.target.value) })}
          className="w-full h-1.5 bg-gray-700 rounded appearance-none cursor-pointer accent-blue-500" />
      </div>
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-sm text-gray-200">
            <Wheat size={13} className="text-amber-400" /><span>餌消費率</span>
          </div>
          <span className="text-sm font-mono text-amber-300">{params.mazavegeFeedConsumptionPct}%</span>
        </div>
        <input type="range" min={50} max={100} step={1} value={params.mazavegeFeedConsumptionPct}
          onChange={(e) => onChange({ ...params, mazavegeFeedConsumptionPct: Number(e.target.value) })}
          className="w-full h-1.5 bg-gray-700 rounded appearance-none cursor-pointer accent-amber-500" />
      </div>

      {/* 製品単価 */}
      <SectionHeader title="製品単価" color="amber" />
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-sm text-gray-200">
            <Tag size={13} className="text-green-400" /><span>マザベジ単価</span>
          </div>
          <span className="text-sm font-mono text-green-300">${params.mazavegeUnitPrice}/kg</span>
        </div>
        <input type="range" min={1} max={100} step={1} value={params.mazavegeUnitPrice}
          onChange={(e) => onChange({ ...params, mazavegeUnitPrice: Number(e.target.value) })}
          className="w-full h-1.5 bg-gray-700 rounded appearance-none cursor-pointer accent-green-500" />
      </div>
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-sm text-gray-200">
            <Tag size={13} className="text-blue-400" /><span>フィッシュ単価</span>
          </div>
          <span className="text-sm font-mono text-blue-300">${params.mazavegeFishUnitPrice}/kg</span>
        </div>
        <input type="range" min={1} max={50} step={1} value={params.mazavegeFishUnitPrice}
          onChange={(e) => onChange({ ...params, mazavegeFishUnitPrice: Number(e.target.value) })}
          className="w-full h-1.5 bg-gray-700 rounded appearance-none cursor-pointer accent-blue-500" />
      </div>
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-sm text-gray-200">
            <Tag size={13} className="text-amber-400" /><span>餌単価</span>
          </div>
          <span className="text-sm font-mono text-amber-300">${params.mazavegeFeedUnitPrice}/kg</span>
        </div>
        <input type="range" min={1} max={20} step={1} value={params.mazavegeFeedUnitPrice}
          onChange={(e) => onChange({ ...params, mazavegeFeedUnitPrice: Number(e.target.value) })}
          className="w-full h-1.5 bg-gray-700 rounded appearance-none cursor-pointer accent-amber-500" />
      </div>

      {/* 売上・決済 */}
      <SectionHeader title="売上・決済" color="purple" />
      <SliderRow label="MVT決済比率" value={params.mvtPaymentRatio} min={0} max={100} onChange={set("mvtPaymentRatio")} unit="%" recommendKey="mvtPaymentRatio" icon={<ShoppingCart size={13} />} />
      <SliderRow label="売上成長率" value={params.revenueGrowthRate} min={0} max={30} onChange={set("revenueGrowthRate")} unit="%/月" recommendKey="revenueGrowthRate" />

      {/* カーボン・プロテイン */}
      <SectionHeader title="カーボン・プロテイン" color="blue" />
      <SliderRow label="CO₂市場価格" value={params.co2MarketPrice} min={1} max={200} onChange={set("co2MarketPrice")} unit="$/t" recommendKey="co2MarketPrice" />
      <SliderRow label="CO₂吸収率" value={params.co2AbsorptionRate} min={0.5} max={5} step={0.01} onChange={set("co2AbsorptionRate")} unit="kg/kg" recommendKey="co2AbsorptionRate" />
      <SliderRow label="タンパク質含有率" value={params.proteinContentPct} min={10} max={90} onChange={set("proteinContentPct")} unit="%" recommendKey="proteinContentPct" />

      {/* トークノミクス */}
      <SectionHeader title="トークノミクス" color="blue" />
      <SliderRow label="リリースk係数" value={params.releaseKFactor} min={0} max={1} step={0.01} onChange={set("releaseKFactor")} unit="" recommendKey="releaseKFactor" />

      {/* シミュレーション期間 */}
      <SectionHeader title="シミュレーション期間" color="cyan" />
      <SliderRow label="シミュレーション月数" value={params.simulationMonths} min={12} max={1200} step={12} onChange={set("simulationMonths")} unit="ヶ月" />

      {/* カーボン係数 参考表示 */}
      <div className="mt-4 p-3 bg-gray-800 rounded text-xs text-gray-400 space-y-1">
        <div className="font-semibold text-gray-300 mb-2">製品別クレジット係数</div>
        <div className="flex justify-between"><span className="flex items-center gap-1"><Package size={11} />マザベジ</span><span>カーボン×{PRODUCT_CARBON_FACTOR.mazavege} / プロテイン×{PRODUCT_PROTEIN_VALUE.mazavege}</span></div>
        <div className="flex justify-between"><span className="flex items-center gap-1"><Fish size={11} />フィッシュ</span><span>カーボン×{PRODUCT_CARBON_FACTOR.mazavegeFish} / プロテイン×{PRODUCT_PROTEIN_VALUE.mazavegeFish}</span></div>
        <div className="flex justify-between"><span className="flex items-center gap-1"><Wheat size={11} />餌</span><span>カーボン×{PRODUCT_CARBON_FACTOR.mazavegeFeed} / プロテイン×{PRODUCT_PROTEIN_VALUE.mazavegeFeed}</span></div>
      </div>
    </div>
  );
}
