/**
 * Chart Components — v6 Product-Based Simulator
 * Design: Data Observatory — Dark backgrounds, glowing lines
 *
 * Tabs:
 *  - 総合ビュー (supply + price dual axis)
 *  - 製品フロー (product consumption + credits) ★NEW
 *  - バーンドライバー別 (stacked bar)
 *  - 流動性推移 (consumed vs released)
 *  - 価格推移 (theoretical price)
 *  - SEF成長 (units + production)
 *  - FC推奨スコア (fresh-cut recommendation score)
 */
import { useSimulation } from "@/contexts/SimulationContext";
import { formatNumber, formatPrice } from "@/lib/simulation";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ComposedChart, ReferenceLine,
} from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const GRID_COLOR = "rgba(255,255,255,0.06)";
const AXIS_COLOR = "rgba(255,255,255,0.3)";
const TOOLTIP_BG = "rgba(10,15,30,0.95)";
const TOOLTIP_BORDER = "rgba(16,185,129,0.2)";

const COLORS = {
  emerald: "#10b981",
  red: "#ef4444",
  blue: "#3b82f6",
  amber: "#f59e0b",
  purple: "#8b5cf6",
  cyan: "#06b6d4",
  pink: "#ec4899",
  lime: "#84cc16",
  white: "#e2e8f0",
};

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null;
  return (
    <div
      className="rounded-lg border px-3 py-2 text-xs font-mono max-w-[280px]"
      style={{ background: TOOLTIP_BG, borderColor: TOOLTIP_BORDER, backdropFilter: "blur(8px)" }}
    >
      <p className="text-muted-foreground mb-1">Month {label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground truncate">{entry.name}:</span>
          <span className="text-foreground font-semibold tabular-nums ml-auto">
            {typeof entry.value === "number"
              ? entry.value >= 1000000 ? formatNumber(entry.value, 2)
              : entry.value >= 1 ? new Intl.NumberFormat("ja-JP").format(Math.round(entry.value))
              : entry.value.toFixed(6)
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function ChartCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border/50 bg-card/30 p-3 sm:p-4">
      <div className="mb-3">
        <h4 className="text-xs font-semibold text-foreground">{title}</h4>
        <p className="text-[10px] text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

// ===== Overview Chart =====
function OverviewChart() {
  const { results, freshCutRecommendations } = useSimulation();
  const sampleRate = Math.max(1, Math.floor(results.length / 200));
  const data = results.filter((_, i) => i % sampleRate === 0 || i === results.length - 1);
  const highFC = freshCutRecommendations.filter(r => r.confidence === "high");

  return (
    <ChartCard title="総合ビュー" description="流動トークン量と理論価格の推移（FC推奨月をマーク）">
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis dataKey="month" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis yAxisId="left" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => formatNumber(v, 1)} />
            <YAxis yAxisId="right" orientation="right" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => formatPrice(v)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "10px", color: AXIS_COLOR }} iconSize={8} />
            {highFC.map((fc) => (
              <ReferenceLine key={`fc-${fc.month}`} x={fc.month} yAxisId="left" stroke={COLORS.amber} strokeDasharray="3 3" strokeWidth={1} />
            ))}
            <Area yAxisId="left" type="monotone" dataKey="liquidTokens" name="流動トークン" stroke={COLORS.emerald} fill="rgba(16,185,129,0.1)" strokeWidth={2} />
            <Area yAxisId="left" type="monotone" dataKey="cumulativeBurn" name="累積バーン" stroke={COLORS.red} fill="rgba(239,68,68,0.05)" strokeWidth={1.5} />
            <Line yAxisId="right" type="monotone" dataKey="theoreticalPrice" name="理論価格" stroke={COLORS.amber} strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ===== Product Flow Chart (NEW) =====
function ProductFlowChart() {
  const { results } = useSimulation();
  const sampleRate = Math.max(1, Math.floor(results.length / 100));
  const data = results.filter((d, i) => d.month > 0 && (i % sampleRate === 0 || i === results.length - 1));

  return (
    <ChartCard title="製品フロー" description="3製品の消費量推移（消費 → クレジット発行 → バーンの源泉）">
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis dataKey="month" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => formatNumber(v, 1) + "kg"} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "10px", color: AXIS_COLOR }} iconSize={8} />
            <Bar dataKey="mazavegeConsumed" name="マザベジ" stackId="consumed" fill={COLORS.emerald} />
            <Bar dataKey="mazavegeFishConsumed" name="マザベジフィッシュ" stackId="consumed" fill={COLORS.blue} />
            <Bar dataKey="mazavegeFeedConsumed" name="マザベジ餌" stackId="consumed" fill={COLORS.amber} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ===== Product Revenue Chart (NEW) =====
function ProductRevenueChart() {
  const { results } = useSimulation();
  const sampleRate = Math.max(1, Math.floor(results.length / 100));
  const data = results.filter((d, i) => d.month > 0 && (i % sampleRate === 0 || i === results.length - 1));

  return (
    <ChartCard title="製品別売上" description="3製品の売上推移と総売上の成長">
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis dataKey="month" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis yAxisId="left" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => "$" + formatNumber(v, 1)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "10px", color: AXIS_COLOR }} iconSize={8} />
            <Bar yAxisId="left" dataKey="mazavegeRevenue" name="マザベジ売上" stackId="rev" fill={COLORS.emerald} />
            <Bar yAxisId="left" dataKey="mazavegeFishRevenue" name="フィッシュ売上" stackId="rev" fill={COLORS.blue} />
            <Bar yAxisId="left" dataKey="mazavegeFeedRevenue" name="餌売上" stackId="rev" fill={COLORS.amber} />
            <Line yAxisId="left" type="monotone" dataKey="monthlyRevenue" name="総売上" stroke={COLORS.white} strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ===== Product Credits Chart (NEW) =====
function ProductCreditsChart() {
  const { results } = useSimulation();
  const sampleRate = Math.max(1, Math.floor(results.length / 100));
  const data = results.filter((d, i) => d.month > 0 && (i % sampleRate === 0 || i === results.length - 1));

  return (
    <ChartCard title="製品別クレジット発行" description="消費から発行されるカーボン（トン）・プロテイン（USD）クレジット">
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis dataKey="month" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis yAxisId="left" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => formatNumber(v, 1) + "t"} />
            <YAxis yAxisId="right" orientation="right" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => "$" + formatNumber(v)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "10px", color: AXIS_COLOR }} iconSize={8} />
            {/* Carbon credits (tons) - left axis */}
            <Bar yAxisId="left" dataKey="mazavegeCarbonCredit" name="マザベジ C-Cr" stackId="carbon" fill="rgba(16,185,129,0.6)" />
            <Bar yAxisId="left" dataKey="mazavegeFishCarbonCredit" name="フィッシュ C-Cr" stackId="carbon" fill="rgba(59,130,246,0.6)" />
            <Bar yAxisId="left" dataKey="mazavegeFeedCarbonCredit" name="餌 C-Cr" stackId="carbon" fill="rgba(245,158,11,0.6)" />
            {/* Protein credits (USD) - right axis */}
            <Line yAxisId="right" type="monotone" dataKey="mazavegeProteinCredit" name="マザベジ P-Cr" stroke={COLORS.emerald} strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
            <Line yAxisId="right" type="monotone" dataKey="mazavegeFishProteinCredit" name="フィッシュ P-Cr" stroke={COLORS.blue} strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
            <Line yAxisId="right" type="monotone" dataKey="mazavegeFeedProteinCredit" name="餌 P-Cr" stroke={COLORS.amber} strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ===== Burn Drivers Stacked Bar =====
function BurnDriversChart() {
  const { results } = useSimulation();
  const sampleRate = Math.max(1, Math.floor(results.length / 100));
  const data = results.filter((d, i) => d.month > 0 && (i % sampleRate === 0 || i === results.length - 1));

  return (
    <ChartCard title="バーンドライバー別" description="カーボン/プロテイン/SEFクレジットの月次バーン内訳">
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis dataKey="month" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => formatNumber(v, 1)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "10px", color: AXIS_COLOR }} iconSize={8} />
            <Bar dataKey="carbonBurn" name="カーボンCr" stackId="burn" fill={COLORS.emerald} />
            <Bar dataKey="proteinBurn" name="プロテインCr" stackId="burn" fill={COLORS.pink} />
            <Bar dataKey="sefCreditBurn" name="SEFクレジット" stackId="burn" fill={COLORS.cyan} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ===== Liquidity Chart =====
function LiquidityChart() {
  const { results } = useSimulation();
  const sampleRate = Math.max(1, Math.floor(results.length / 200));
  const data = results.filter((_, i) => i % sampleRate === 0 || i === results.length - 1);

  return (
    <ChartCard title="流動性推移" description="流動トークン消費・解放と残高の推移">
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis dataKey="month" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis yAxisId="left" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => formatNumber(v, 1)} />
            <YAxis yAxisId="right" orientation="right" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => `${v.toFixed(2)}%`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "10px", color: AXIS_COLOR }} iconSize={8} />
            <Bar yAxisId="left" dataKey="liquidityConsumed" name="消費" fill="rgba(239,68,68,0.4)" />
            <Bar yAxisId="left" dataKey="liquidityReleased" name="解放" fill="rgba(59,130,246,0.4)" />
            <Line yAxisId="right" type="monotone" dataKey="liquidityPct" name="流動性%" stroke={COLORS.white} strokeWidth={1.5} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ===== Price Chart =====
function PriceChart() {
  const { results, freshCutRecommendations } = useSimulation();
  const sampleRate = Math.max(1, Math.floor(results.length / 200));
  const data = results.filter((_, i) => i % sampleRate === 0 || i === results.length - 1);
  const highFC = freshCutRecommendations.filter(r => r.confidence === "high");

  return (
    <ChartCard title="価格推移" description="MVT理論価格の推移（FC推奨月をマーク）">
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis dataKey="month" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => formatPrice(v)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "10px", color: AXIS_COLOR }} iconSize={8} />
            {highFC.map((fc) => (
              <ReferenceLine key={`fc-p-${fc.month}`} x={fc.month} stroke={COLORS.amber} strokeDasharray="3 3" strokeWidth={1} label={{ value: "FC", position: "top", fill: COLORS.amber, fontSize: 9 }} />
            ))}
            <Area type="monotone" dataKey="theoreticalPrice" name="理論価格" stroke={COLORS.amber} fill="rgba(245,158,11,0.1)" strokeWidth={2} />
            <ReferenceLine y={1} stroke="#666" strokeDasharray="5 5" label={{ value: "初期$1", fill: "#888", fontSize: 9 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ===== SEF Growth Chart =====
function SefChart() {
  const { results } = useSimulation();
  const sampleRate = Math.max(1, Math.floor(results.length / 200));
  const data = results.filter((_, i) => i % sampleRate === 0 || i === results.length - 1);

  return (
    <ChartCard title="SEF成長" description="SEF稼働台数と月間生産量の推移">
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis dataKey="month" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis yAxisId="left" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} tickFormatter={(v) => formatNumber(v, 1)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "10px", color: AXIS_COLOR }} iconSize={8} />
            <Area yAxisId="left" type="monotone" dataKey="activeSefUnits" name="SEF台数" stroke={COLORS.cyan} fill="rgba(6,182,212,0.1)" strokeWidth={2} />
            <Line yAxisId="right" type="monotone" dataKey="monthlyProduction" name="月間生産量(kg)" stroke={COLORS.purple} strokeWidth={1.5} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ===== Fresh-Cut Recommendation Score =====
function FreshCutScoreChart() {
  const { results, freshCutRecommendations } = useSimulation();
  const sampleRate = Math.max(1, Math.floor(results.length / 200));
  const data = results.filter((_, i) => i % sampleRate === 0 || i === results.length - 1);

  return (
    <ChartCard title="フレッシュカット推奨スコア" description="スコアが70以上で推奨、85以上で強推奨">
      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis dataKey="month" stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <YAxis domain={[0, 100]} stroke={AXIS_COLOR} tick={{ fontSize: 10, fill: AXIS_COLOR }} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "10px", color: AXIS_COLOR }} iconSize={8} />
            <Area type="monotone" dataKey="freshCutScore" name="FC推奨スコア" stroke={COLORS.purple} fill="rgba(139,92,246,0.1)" strokeWidth={2} />
            <ReferenceLine y={70} stroke={COLORS.amber} strokeDasharray="5 5" label={{ value: "推奨ライン", fill: COLORS.amber, fontSize: 9 }} />
            <ReferenceLine y={85} stroke={COLORS.red} strokeDasharray="5 5" label={{ value: "強推奨", fill: COLORS.red, fontSize: 9 }} />
            {freshCutRecommendations.map((fc) => (
              <ReferenceLine
                key={`fc-s-${fc.month}`}
                x={fc.month}
                stroke={fc.confidence === "high" ? COLORS.red : fc.confidence === "medium" ? COLORS.amber : "#888"}
                strokeDasharray="3 3"
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

// ===== Main Charts Component =====
export default function Charts() {
  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="w-full justify-start bg-card/30 border border-border/50 rounded-lg p-1 h-auto flex-wrap gap-1">
        <TabsTrigger value="overview" className="text-[11px] px-3 py-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-md">
          総合ビュー
        </TabsTrigger>
        <TabsTrigger value="products" className="text-[11px] px-3 py-1.5 data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400 rounded-md">
          製品フロー
        </TabsTrigger>
        <TabsTrigger value="revenue" className="text-[11px] px-3 py-1.5 data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400 rounded-md">
          製品別売上
        </TabsTrigger>
        <TabsTrigger value="credits" className="text-[11px] px-3 py-1.5 data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400 rounded-md">
          クレジット発行
        </TabsTrigger>
        <TabsTrigger value="drivers" className="text-[11px] px-3 py-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-md">
          バーンドライバー
        </TabsTrigger>
        <TabsTrigger value="liquidity" className="text-[11px] px-3 py-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-md">
          流動性
        </TabsTrigger>
        <TabsTrigger value="price" className="text-[11px] px-3 py-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-md">
          価格推移
        </TabsTrigger>
        <TabsTrigger value="sef" className="text-[11px] px-3 py-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-md">
          SEF成長
        </TabsTrigger>
        <TabsTrigger value="fcscore" className="text-[11px] px-3 py-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-md">
          FC推奨スコア
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview"><OverviewChart /></TabsContent>
      <TabsContent value="products"><ProductFlowChart /></TabsContent>
      <TabsContent value="revenue"><ProductRevenueChart /></TabsContent>
      <TabsContent value="credits"><ProductCreditsChart /></TabsContent>
      <TabsContent value="drivers"><BurnDriversChart /></TabsContent>
      <TabsContent value="liquidity"><LiquidityChart /></TabsContent>
      <TabsContent value="price"><PriceChart /></TabsContent>
      <TabsContent value="sef"><SefChart /></TabsContent>
      <TabsContent value="fcscore"><FreshCutScoreChart /></TabsContent>
    </Tabs>
  );
}
