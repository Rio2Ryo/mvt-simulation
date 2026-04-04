import React, { useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart,
} from "recharts";
import { MonthlyData, formatNumber, formatPrice } from "../lib/simulation";

interface Props {
  data: MonthlyData[];
}

type TabId =
  | "price"
  | "burn"
  | "liquidity"
  | "sef"
  | "productFlow"
  | "productRevenue"
  | "credits";

const TABS: { id: TabId; label: string }[] = [
  { id: "price", label: "価格" },
  { id: "burn", label: "バーン" },
  { id: "liquidity", label: "流動性" },
  { id: "sef", label: "SEF" },
  { id: "productFlow", label: "製品フロー" },
  { id: "productRevenue", label: "製品売上" },
  { id: "credits", label: "クレジット" },
];

function ChartTooltip({ active, payload, label, formatter }: {
  active?: boolean; payload?: { name: string; value: number; color: string }[];
  label?: string | number; formatter?: (v: number, name: string) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-600 rounded p-2 text-xs shadow-xl">
      <div className="text-gray-400 mb-1">月{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span style={{ color: p.color }}>■</span>
          <span className="text-gray-300">{p.name}:</span>
          <span className="text-white font-mono">{formatter ? formatter(p.value, p.name) : p.value}</span>
        </div>
      ))}
    </div>
  );
}

function sampleData(data: MonthlyData[], maxPoints = 120): MonthlyData[] {
  if (data.length <= maxPoints) return data;
  const step = Math.ceil(data.length / maxPoints);
  return data.filter((_, i) => i % step === 0 || i === data.length - 1);
}

export function Charts({ data }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("price");
  const sampled = sampleData(data);

  const chartData = sampled.map((d) => ({
    month: d.month,
    price: +d.theoreticalPrice.toFixed(4),
    liquidTokens: d.liquidTokens,
    totalLocked: d.totalLocked,
    liquidityPct: +d.liquidityPct.toFixed(3),
    cumulativeBurnPct: +d.cumulativeBurnPct.toFixed(4),
    totalBurn: d.totalBurn,
    carbonBurn: d.carbonBurn,
    proteinBurn: d.proteinBurn,
    sefCreditBurn: d.sefCreditBurn,
    activeSefUnits: d.activeSefUnits,
    monthlyProduction: d.monthlyProduction,
    mazavegeConsumed: +d.mazavegeConsumed.toFixed(0),
    mazavegeFishConsumed: +d.mazavegeFishConsumed.toFixed(0),
    mazavegeFeedConsumed: +d.mazavegeFeedConsumed.toFixed(0),
    mazavegeRevenue: +d.mazavegeRevenue.toFixed(0),
    mazavegeFishRevenue: +d.mazavegeFishRevenue.toFixed(0),
    mazavegeFeedRevenue: +d.mazavegeFeedRevenue.toFixed(0),
    monthlyRevenue: +d.monthlyRevenue.toFixed(0),
    carbonCreditsGenerated: +d.carbonCreditsGenerated.toFixed(2),
    mazavegeProteinCredit: +d.mazavegeProteinCredit.toFixed(0),
    mazavegeFishProteinCredit: +d.mazavegeFishProteinCredit.toFixed(0),
    mazavegeFeedProteinCredit: +d.mazavegeFeedProteinCredit.toFixed(0),
  }));

  return (
    <div className="bg-gray-900 rounded-lg p-4 h-full flex flex-col">
      {/* Tab bar */}
      <div className="flex flex-wrap gap-1 mb-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-blue-600 text-white"
                : "bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0">
        {/* 価格チャート */}
        {activeTab === "price" && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6b7280" tick={{ fontSize: 11 }} label={{ value: "月", position: "insideBottom", offset: -2, fill: "#6b7280", fontSize: 11 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => formatPrice(v)} />
              <Tooltip content={(p) => <ChartTooltip {...p} formatter={(v) => formatPrice(v)} />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#9ca3af" }} />
              <Area type="monotone" dataKey="price" name="理論価格" stroke="#3b82f6" fill="url(#priceGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {/* バーンチャート */}
        {activeTab === "burn" && (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6b7280" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => formatNumber(v, 0)} />
              <YAxis yAxisId="right" orientation="right" stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => v.toFixed(2) + "%"} />
              <Tooltip content={(p) => <ChartTooltip {...p} formatter={(v, n) => n.includes("%") ? v.toFixed(3) + "%" : formatNumber(v, 0)} />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#9ca3af" }} />
              <Bar yAxisId="left" dataKey="carbonBurn" name="カーボンバーン" stackId="a" fill="#10b981" />
              <Bar yAxisId="left" dataKey="proteinBurn" name="プロテインバーン" stackId="a" fill="#f59e0b" />
              <Bar yAxisId="left" dataKey="sefCreditBurn" name="SEFクレジットバーン" stackId="a" fill="#8b5cf6" />
              <Line yAxisId="right" type="monotone" dataKey="cumulativeBurnPct" name="累積バーン%" stroke="#ef4444" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        )}

        {/* 流動性チャート */}
        {activeTab === "liquidity" && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="liquidGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="lockedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6b7280" tick={{ fontSize: 11 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => formatNumber(v, 0)} />
              <Tooltip content={(p) => <ChartTooltip {...p} formatter={(v) => formatNumber(v, 0)} />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#9ca3af" }} />
              <Area type="monotone" dataKey="liquidTokens" name="流動トークン" stroke="#06b6d4" fill="url(#liquidGrad)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="totalLocked" name="ロック済み" stroke="#8b5cf6" fill="url(#lockedGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {/* SEFチャート */}
        {activeTab === "sef" && (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6b7280" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => formatNumber(v, 0)} />
              <YAxis yAxisId="right" orientation="right" stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => formatNumber(v, 0) + " kg"} />
              <Tooltip content={(p) => <ChartTooltip {...p} formatter={(v, n) => n.includes("kg") || n.includes("生産") ? formatNumber(v, 0) + " kg" : formatNumber(v, 0) + " 台"} />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#9ca3af" }} />
              <Bar yAxisId="left" dataKey="activeSefUnits" name="稼働SEF台数" fill="#06b6d4" opacity={0.8} />
              <Line yAxisId="right" type="monotone" dataKey="monthlyProduction" name="月間生産量 kg" stroke="#10b981" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        )}

        {/* 製品フロー: 消費量積み上げ棒グラフ */}
        {activeTab === "productFlow" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6b7280" tick={{ fontSize: 11 }} label={{ value: "月", position: "insideBottom", offset: -2, fill: "#6b7280", fontSize: 11 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => formatNumber(v, 0) + " kg"} />
              <Tooltip content={(p) => <ChartTooltip {...p} formatter={(v) => formatNumber(v, 0) + " kg"} />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#9ca3af" }} />
              <Bar dataKey="mazavegeConsumed" name="マザベジ消費" stackId="consumed" fill="#22c55e" />
              <Bar dataKey="mazavegeFishConsumed" name="フィッシュ消費" stackId="consumed" fill="#3b82f6" />
              <Bar dataKey="mazavegeFeedConsumed" name="餌消費" stackId="consumed" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        )}

        {/* 製品別売上: 積み上げ棒 + 総売上ライン */}
        {activeTab === "productRevenue" && (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6b7280" tick={{ fontSize: 11 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => "$" + formatNumber(v, 0)} />
              <Tooltip content={(p) => <ChartTooltip {...p} formatter={(v) => "$" + formatNumber(v, 0)} />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#9ca3af" }} />
              <Bar dataKey="mazavegeRevenue" name="マザベジ売上" stackId="rev" fill="#22c55e" />
              <Bar dataKey="mazavegeFishRevenue" name="フィッシュ売上" stackId="rev" fill="#3b82f6" />
              <Bar dataKey="mazavegeFeedRevenue" name="餌売上" stackId="rev" fill="#f59e0b" />
              <Line type="monotone" dataKey="monthlyRevenue" name="総売上" stroke="#f43f5e" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        )}

        {/* クレジット発行: カーボン棒 + プロテインライン */}
        {activeTab === "credits" && (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6b7280" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="carbon" stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => formatNumber(v, 1) + " t"} />
              <YAxis yAxisId="protein" orientation="right" stroke="#6b7280" tick={{ fontSize: 11 }} tickFormatter={(v) => "$" + formatNumber(v, 0)} />
              <Tooltip content={(p) => <ChartTooltip {...p} formatter={(v, n) => n.includes("$") || n.includes("プロテイン") ? "$" + formatNumber(v, 0) : formatNumber(v, 2) + " t"} />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#9ca3af" }} />
              <Bar yAxisId="carbon" dataKey="carbonCreditsGenerated" name="カーボンクレジット (t)" fill="#10b981" opacity={0.8} />
              <Line yAxisId="protein" type="monotone" dataKey="mazavegeProteinCredit" name="マザベジ プロテイン($)" stroke="#22c55e" strokeWidth={1.5} dot={false} />
              <Line yAxisId="protein" type="monotone" dataKey="mazavegeFishProteinCredit" name="フィッシュ プロテイン($)" stroke="#3b82f6" strokeWidth={1.5} dot={false} />
              <Line yAxisId="protein" type="monotone" dataKey="mazavegeFeedProteinCredit" name="餌 プロテイン($)" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
