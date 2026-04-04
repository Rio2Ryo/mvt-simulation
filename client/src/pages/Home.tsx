/**
 * MVT Platform Simulator — Main Page v5
 * Design: Data Observatory
 * 
 * 設計思想: ユーザーは市場入力のみ操作、エンジンが自動算出
 * Layout:
 *  - Sticky header
 *  - Left sidebar: 市場入力パネル (scrollable)
 *  - Main: KPI → Charts → Fresh-cut advisor → Data table → Formulas
 */
import { SimulationProvider } from "@/contexts/SimulationContext";
import ParameterPanel from "@/components/ParameterPanel";
import KpiSummary from "@/components/KpiSummary";
import Charts from "@/components/Charts";
import FormulaPanel from "@/components/FormulaPanel";
import DataTable from "@/components/DataTable";
import FreshCutLog from "@/components/FreshCutLog";
import AiAssistant from "@/components/AiAssistant";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Flame, Menu, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { INITIAL_LIQUIDITY, formatNumber } from "@/lib/simulation";

const HERO_BG = "https://d2xsxph8kpxj0f.cloudfront.net/108073057/CfRjJnvcUJaVHXf6g42Kvc/hero-bg-XsWsRnBBNz2WdfDfkvjMQA.webp";
const EARTH_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/108073057/CfRjJnvcUJaVHXf6g42Kvc/earth-regen-o5WhyvnfBnvMKmrMFXZgxj.webp";

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <SimulationProvider>
      <div className="min-h-screen bg-background grid-bg">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center justify-between px-4 h-14">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-1.5 rounded-md hover:bg-accent transition-colors"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Flame className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h1 className="text-sm font-bold text-foreground tracking-tight leading-none">
                    MVT Platform Simulator
                  </h1>
                  <p className="text-[10px] text-muted-foreground font-mono">
                    意思決定支援エンジン v5.0
                  </p>
                </div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-400">LIVE</span>
              </div>
              <span className="text-[10px] text-muted-foreground font-mono">
                初期価格$1 | 流動性{formatNumber(INITIAL_LIQUIDITY)} | 3 Burn Drivers
              </span>
            </div>
          </div>
        </header>

        <div className="flex relative">
          {/* Mobile sidebar overlay */}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 z-40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}
          </AnimatePresence>

          {/* Sidebar */}
          <aside
            className={`
              fixed lg:sticky top-14 z-40 lg:z-0
              w-[320px] lg:w-[340px] h-[calc(100vh-3.5rem)]
              border-r border-border/50 bg-background/95 lg:bg-transparent backdrop-blur-xl lg:backdrop-blur-none
              transition-transform duration-300 ease-in-out
              ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
              shrink-0
            `}
          >
            <ScrollArea className="h-full">
              <div className="p-4 pb-8">
                <ParameterPanel />
              </div>
            </ScrollArea>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0 p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-5">
            {/* Hero Banner */}
            <div className="relative rounded-xl overflow-hidden border border-border/50" style={{ minHeight: "130px" }}>
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${HERO_BG})` }} />
              <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/70 to-background/40" />
              <div className="relative p-4 sm:p-5 flex items-center gap-4 sm:gap-6">
                <img
                  src={EARTH_IMG}
                  alt="Earth Regeneration"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-primary/20 shadow-lg shadow-primary/10 hidden sm:block"
                />
                <div className="space-y-1.5">
                  <h2 className="text-base sm:text-lg font-bold text-foreground leading-tight">
                    MVT 意思決定支援シミュレーター
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed max-w-xl">
                    市場の入力（売上・SEF建設ペース）を設定するだけで、バーン量・流動性・価格推移・フレッシュカットの最適タイミングを自動算出。
                    AIアシスタントに質問しながらパラメータを調整できます。
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono">
                      カーボンCr 0.6
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 font-mono">
                      プロテインCr 0.4
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono">
                      SEFクレジット
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono">
                      自動算出
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* KPI Summary */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                <div className="w-1 h-4 rounded-full bg-primary" />
                ダッシュボード
              </h3>
              <KpiSummary />
            </section>

            {/* Charts */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                <div className="w-1 h-4 rounded-full bg-emerald-400" />
                グラフ
              </h3>
              <Charts />
            </section>

            {/* Fresh-cut Advisor + Data Table */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                <div className="w-1 h-4 rounded-full bg-amber-400" />
                フレッシュカット推奨 & 月次データ
              </h3>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <FreshCutLog />
                <DataTable />
              </div>
            </section>

            {/* Formula Reference */}
            <section>
              <FormulaPanel />
            </section>

            {/* Regeneration Cycle */}
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-primary">地球再生サイクル</h3>
              <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono">
                <span className="px-2 py-1 rounded bg-cyan-500/10 text-cyan-400">SEF建設</span>
                <span className="text-muted-foreground">→</span>
                <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400">CO₂吸収</span>
                <span className="text-muted-foreground">→</span>
                <span className="px-2 py-1 rounded bg-pink-500/10 text-pink-400">タンパク質生産</span>
                <span className="text-muted-foreground">→</span>
                <span className="px-2 py-1 rounded bg-red-500/10 text-red-400">MVTバーン</span>
                <span className="text-muted-foreground">→</span>
                <span className="px-2 py-1 rounded bg-amber-500/10 text-amber-400">供給減少</span>
                <span className="text-muted-foreground">→</span>
                <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-400">価値上昇</span>
              </div>
              <p className="text-[10px] text-muted-foreground">
                SEFが建設されるたびに藻類（MZW）がCO₂を吸収し、タンパク質を生産。その貢献がMVTバーンに変換され、流動トークンが減少し価値が上昇する循環型エコシステム。
              </p>
            </div>

            {/* Footer */}
            <footer className="border-t border-border/50 pt-4 pb-8">
              <p className="text-[10px] text-muted-foreground text-center font-mono">
                MVT Platform Simulator v5.0 — シミュレーション結果は仮想的なものであり、実際のトークン価格を保証するものではありません
              </p>
            </footer>
          </main>
        </div>
      </div>
      {/* AI Assistant */}
      <AiAssistant />
    </SimulationProvider>
  );
}
