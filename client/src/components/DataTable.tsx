/**
 * Data Table — v5 Market-Input Based
 * Monthly results with burn driver breakdown, liquidity, and FC recommendations
 */
import { useSimulation } from "@/contexts/SimulationContext";
import { formatNumber, formatPrice, formatPercent } from "@/lib/simulation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";

export default function DataTable() {
  const { results, freshCutRecommendations } = useSimulation();
  const [expanded, setExpanded] = useState(false);

  const interval = results.length > 120 ? 12 : results.length > 24 ? 3 : 1;
  const displayData = expanded
    ? results.slice(1)
    : results.slice(1).filter((_, i) => i % interval === 0);

  const fcMonths = new Set(freshCutRecommendations.map((r) => r.month));

  return (
    <div className="rounded-lg border border-border/50 bg-card/30 overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b border-border/50">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">
          月次データ
        </h3>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[10px] text-primary hover:underline font-mono"
        >
          {expanded ? "概要表示" : "全月表示"}
        </button>
      </div>
      <ScrollArea className="h-[400px]">
        <table className="w-full text-[10px] font-mono">
          <thead className="sticky top-0 bg-card/95 backdrop-blur-sm">
            <tr className="border-b border-border/50">
              <th className="text-left p-2 text-muted-foreground font-medium">月</th>
              <th className="text-right p-2 text-emerald-400/70 font-medium">流動トークン</th>
              <th className="text-right p-2 text-red-400/70 font-medium">累積バーン</th>
              <th className="text-right p-2 text-blue-400/70 font-medium">ロック残</th>
              <th className="text-right p-2 text-amber-400/70 font-medium">価格</th>
              <th className="text-right p-2 text-emerald-400/70 font-medium">C-Burn</th>
              <th className="text-right p-2 text-pink-400/70 font-medium">P-Burn</th>
              <th className="text-right p-2 text-cyan-400/70 font-medium">SEF</th>
              <th className="text-right p-2 text-violet-400/70 font-medium">流動性%</th>
              <th className="text-center p-2 text-amber-400/70 font-medium">FC</th>
            </tr>
          </thead>
          <tbody>
            {displayData.map((row) => {
              const isFC = fcMonths.has(row.month);
              return (
                <tr
                  key={row.month}
                  className={`border-b border-border/30 hover:bg-card/50 transition-colors ${
                    isFC ? "bg-amber-500/5" : ""
                  }`}
                >
                  <td className="p-2 text-foreground font-medium">M{row.month}</td>
                  <td className="p-2 text-right text-emerald-400 tabular-nums">
                    {formatNumber(row.liquidTokens, 1)}
                  </td>
                  <td className="p-2 text-right text-red-400 tabular-nums">
                    {formatNumber(row.cumulativeBurn, 1)}
                  </td>
                  <td className="p-2 text-right text-blue-400 tabular-nums">
                    {formatNumber(row.totalLocked, 1)}
                  </td>
                  <td className="p-2 text-right text-amber-400 tabular-nums">
                    {formatPrice(row.theoreticalPrice)}
                  </td>
                  <td className="p-2 text-right text-emerald-400/70 tabular-nums">
                    {row.carbonBurn > 0 ? formatNumber(row.carbonBurn) : "—"}
                  </td>
                  <td className="p-2 text-right text-pink-400/70 tabular-nums">
                    {row.proteinBurn > 0 ? formatNumber(row.proteinBurn) : "—"}
                  </td>
                  <td className="p-2 text-right text-cyan-400/70 tabular-nums">
                    {row.activeSefUnits.toLocaleString()}
                  </td>
                  <td className="p-2 text-right text-violet-400/70 tabular-nums">
                    {formatPercent(row.liquidityPct)}
                  </td>
                  <td className="p-2 text-center">
                    {isFC && (
                      <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  );
}
