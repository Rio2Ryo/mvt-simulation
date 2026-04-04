/**
 * Fresh-Cut Advisor v5
 * Shows AI-derived recommendations for optimal fresh-cut timing
 */
import { useSimulation } from "@/contexts/SimulationContext";
import { formatNumber, formatPrice, type FreshCutRecommendation } from "@/lib/simulation";
import { Zap, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

function ConfidenceBadge({ confidence }: { confidence: FreshCutRecommendation["confidence"] }) {
  const config = {
    high: { label: "強推奨", icon: <Zap className="w-3 h-3" />, className: "bg-red-500/10 text-red-400 border-red-500/20" },
    medium: { label: "推奨", icon: <AlertTriangle className="w-3 h-3" />, className: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    low: { label: "検討", icon: <Info className="w-3 h-3" />, className: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  }[confidence];

  return (
    <span className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium border", config.className)}>
      {config.icon}
      {config.label}
    </span>
  );
}

export default function FreshCutLog() {
  const { freshCutRecommendations } = useSimulation();

  if (freshCutRecommendations.length === 0) {
    return (
      <div className="rounded-lg border border-border/50 bg-card/30 p-4">
        <h4 className="text-xs font-semibold text-foreground mb-2 flex items-center gap-2">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          フレッシュカット推奨
        </h4>
        <p className="text-[10px] text-muted-foreground">
          現在のパラメータでは、フレッシュカットの推奨タイミングはありません。
          SEF建設ペースや売上を増やすと推奨が表示されます。
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border/50 bg-card/30 p-4 space-y-3">
      <h4 className="text-xs font-semibold text-foreground flex items-center gap-2">
        <Zap className="w-3.5 h-3.5 text-amber-400" />
        フレッシュカット推奨タイミング
        <span className="text-[9px] text-muted-foreground font-normal">
          ({freshCutRecommendations.length}件)
        </span>
      </h4>
      <div className="space-y-2 max-h-[300px] overflow-y-auto">
        {freshCutRecommendations.map((rec: FreshCutRecommendation, i: number) => (
          <div
            key={i}
            className={cn(
              "rounded-md border p-2.5 text-[10px] space-y-1",
              rec.confidence === "high"
                ? "border-red-500/20 bg-red-500/5"
                : rec.confidence === "medium"
                ? "border-amber-500/20 bg-amber-500/5"
                : "border-border/30 bg-card/20"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-semibold text-foreground">
                Month {rec.month}
              </span>
              <ConfidenceBadge confidence={rec.confidence} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-muted-foreground">
              <div>
                <span className="block text-[9px]">バーン率</span>
                <span className="font-mono text-foreground">{rec.burnRateAtPoint.toFixed(2)}%</span>
              </div>
              <div>
                <span className="block text-[9px]">理論価格</span>
                <span className="font-mono text-foreground">{formatPrice(rec.priceAtPoint)}</span>
              </div>
              <div>
                <span className="block text-[9px]">SEF台数</span>
                <span className="font-mono text-foreground">{rec.sefAtPoint.toLocaleString()}台</span>
              </div>
            </div>
            <p className="text-muted-foreground leading-relaxed">{rec.reason}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
