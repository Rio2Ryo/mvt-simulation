/**
 * MVT Platform Simulation Engine v6
 */

// ===== Constants (Fixed) =====
export const TOTAL_SUPPLY = 10_000_000_000;
export const INITIAL_PRICE = 1.0;
export const INITIAL_LIQUIDITY = 5_000_000;
export const INITIAL_LOCKED = TOTAL_SUPPLY - INITIAL_LIQUIDITY;
export const MAX_SEF_UNITS = 30_000;
export const CARBON_CREDIT_RATIO = 0.6;
export const PROTEIN_CREDIT_RATIO = 0.4;

export const PRODUCT_CARBON_FACTOR = {
  mazavege: 1.0,
  mazavegeFish: 0.7,
  mazavegeFeed: 0.5,
} as const;

export const PRODUCT_PROTEIN_VALUE = {
  mazavege: 0.80,
  mazavegeFish: 0.60,
  mazavegeFeed: 0.30,
} as const;

export interface PeriodPreset { label: string; months: number; shortLabel: string; }
export const PERIOD_PRESETS: PeriodPreset[] = [
  { label: "1週間", months: 1, shortLabel: "1W" },
  { label: "1ヶ月", months: 1, shortLabel: "1M" },
  { label: "1年", months: 12, shortLabel: "1Y" },
  { label: "10年", months: 120, shortLabel: "10Y" },
  { label: "100年", months: 1200, shortLabel: "100Y" },
];

export interface SimulationParams {
  simulationMonths: number;
  initialSefUnits: number;
  monthlySefBuild: number;
  sefProductionKg: number;
  mazavegeAllocPct: number;
  mazavegeFishAllocPct: number;
  mazavegeConsumptionPct: number;
  mazavegeFishConsumptionPct: number;
  mazavegeFeedConsumptionPct: number;
  mazavegeUnitPrice: number;
  mazavegeFishUnitPrice: number;
  mazavegeFeedUnitPrice: number;
  mvtPaymentRatio: number;
  revenueGrowthRate: number;
  co2MarketPrice: number;
  co2AbsorptionRate: number;
  proteinContentPct: number;
  releaseKFactor: number;
}

export const DEFAULT_PARAMS: SimulationParams = {
  simulationMonths: 120,
  initialSefUnits: 50, monthlySefBuild: 5, sefProductionKg: 3000,
  mazavegeAllocPct: 40, mazavegeFishAllocPct: 30,
  mazavegeConsumptionPct: 90, mazavegeFishConsumptionPct: 85, mazavegeFeedConsumptionPct: 95,
  mazavegeUnitPrice: 15, mazavegeFishUnitPrice: 8, mazavegeFeedUnitPrice: 3,
  mvtPaymentRatio: 30, revenueGrowthRate: 5,
  co2MarketPrice: 30, co2AbsorptionRate: 1.83, proteinContentPct: 60, releaseKFactor: 0.3,
};

export interface ParamRecommendation { key: keyof SimulationParams; reason: string; rationale: string; }
export const PARAM_RECOMMENDATIONS: Record<string, ParamRecommendation> = {
  initialSefUnits: { key: "initialSefUnits", reason: "50台 — パイロットフェーズの現実的な出発点", rationale: "最終目標30,000台に対し、50台は技術検証と初期運用を行うパイロットフェーズとして現実的です。" },
  monthlySefBuild: { key: "monthlySefBuild", reason: "月5台 — 製造・設置リードタイムを考慮した堅実なペース", rationale: "SEF1基の建設には用地確保・製造・設置・試運転が必要です。月5台は品質管理を維持しながら拡大できる現実的な数値です。" },
  sefProductionKg: { key: "sefProductionKg", reason: "3,000 kg/月 — SEF1基の標準生産能力", rationale: "SEF1基あたり月間3トンの藻類生産は、工業的な微細藻類培養施設の標準的な生産量です。" },
  mazavegeAllocPct: { key: "mazavegeAllocPct", reason: "40% — 高付加価値食品への重点配分", rationale: "マザベジは最も単価が高い製品です。40%を食品向けに配分することで売上とプロテインクレジットを最大化します。" },
  mazavegeFishAllocPct: { key: "mazavegeFishAllocPct", reason: "30% — 養殖魚の飼料需要に対応", rationale: "マザベジフィッシュは持続可能な水産業として注目されています。30%で安定的な魚生産を維持します。" },
  mazavegeConsumptionPct: { key: "mazavegeConsumptionPct", reason: "90% — 健康食品市場の高い需要", rationale: "スーパーフードとしての藻類食品は需要が高く、生産量の90%が消費される想定です。" },
  mazavegeFishConsumptionPct: { key: "mazavegeFishConsumptionPct", reason: "85% — 養殖サイクルを考慮した消費率", rationale: "魚の養殖には育成期間が必要で、飼料投入から出荷まで時間差があるため85%に設定。" },
  mazavegeFeedConsumptionPct: { key: "mazavegeFeedConsumptionPct", reason: "95% — 飼料は即時消費される", rationale: "養殖・畜産飼料は生産後すぐに使用されるため、消費率が最も高くなります。" },
  mazavegeUnitPrice: { key: "mazavegeUnitPrice", reason: "$15/kg — プレミアム健康食品の市場価格", rationale: "スピルリナ・クロレラ由来のスーパーフード製品は$10-30/kgの価格帯です。$15は競争力ある価格設定です。" },
  mazavegeFishUnitPrice: { key: "mazavegeFishUnitPrice", reason: "$8/kg — 持続可能な養殖魚の市場価格", rationale: "サステナブル養殖魚は通常の魚よりプレミアム価格で取引されます。$8/kgは市場平均として妥当です。" },
  mazavegeFeedUnitPrice: { key: "mazavegeFeedUnitPrice", reason: "$3/kg — 高品質飼料の市場価格", rationale: "従来の魚粉飼料($1.5-2/kg)よりは高いが、栄養価とサステナビリティで差別化されたプレミアム飼料価格です。" },
  mvtPaymentRatio: { key: "mvtPaymentRatio", reason: "30% — MVT決済の初期普及率", rationale: "全売上の30%がMVTで決済されると想定。MVT決済時はバーン率が高いため、デフレ圧力に寄与します。" },
  revenueGrowthRate: { key: "revenueGrowthRate", reason: "月5% — 持続可能な成長率", rationale: "月5%の成長率は年間約80%の成長に相当。スタートアップの初期フェーズとして達成可能な水準です。" },
  co2MarketPrice: { key: "co2MarketPrice", reason: "$30/トン — グローバル平均に近い水準", rationale: "EU-ETSは€50-100/トンですが、ボランタリー市場は$5-50/トンと幅があります。$30は保守的な平均です。" },
  co2AbsorptionRate: { key: "co2AbsorptionRate", reason: "1.83 kg — 微細藻類の科学的CO₂吸収効率", rationale: "クロレラ等の微細藻類は1kgの生産に約1.83kgのCO₂を光合成で固定します。" },
  proteinContentPct: { key: "proteinContentPct", reason: "60% — スピルリナ・クロレラの標準含有率", rationale: "微細藻類のタンパク質含有率は55〜70%。60%は代表的な値です。" },
  releaseKFactor: { key: "releaseKFactor", reason: "k=0.3 — バーンの70%が永久消滅", rationale: "R ≤ k × B (k=0.3) により、70%以上が永久消滅。デフレ圧力を常に維持します。" },
};

export interface FreshCutRecommendation {
  month: number; trigger: string; reason: string;
  confidence: "high" | "medium" | "low";
  suggestedReleasePct: number; priceAtPoint: number; burnRateAtPoint: number; sefAtPoint: number; impact: string;
}

export interface MonthlyData {
  month: number;
  totalLocked: number; liquidTokens: number; liquidityPct: number;
  mazavegeProduced: number; mazavegeFishProduced: number; mazavegeFeedProduced: number;
  mazavegeConsumed: number; mazavegeFishConsumed: number; mazavegeFeedConsumed: number;
  mazavegeRevenue: number; mazavegeFishRevenue: number; mazavegeFeedRevenue: number;
  mazavegeCarbonCredit: number; mazavegeFishCarbonCredit: number; mazavegeFeedCarbonCredit: number;
  mazavegeProteinCredit: number; mazavegeFishProteinCredit: number; mazavegeFeedProteinCredit: number;
  carbonBurn: number; proteinBurn: number; sefCreditBurn: number; totalBurn: number;
  cumulativeBurn: number; cumulativeBurnPct: number;
  activeSefUnits: number; monthlyProduction: number;
  carbonCreditsGenerated: number; proteinCreditsGenerated: number; sefCreditsGenerated: number;
  monthlyRevenue: number; mvtRevenue: number;
  theoreticalPrice: number;
  liquidityConsumed: number; liquidityReleased: number; netLiquidityChange: number;
  monthlyBurnRate: number; netDeflationRate: number;
  freshCutScore: number;
}

export function getMazavegeFeedAllocPct(params: SimulationParams): number {
  return Math.max(0, 100 - params.mazavegeAllocPct - params.mazavegeFishAllocPct);
}

export function runSimulation(params: SimulationParams): { data: MonthlyData[]; freshCutRecommendations: FreshCutRecommendation[]; } {
  const results: MonthlyData[] = [];
  const freshCutRecommendations: FreshCutRecommendation[] = [];
  const feedAllocPct = getMazavegeFeedAllocPct(params);
  let liquidTokens = INITIAL_LIQUIDITY;
  let totalLocked = INITIAL_LOCKED;
  let cumulativeBurn = 0;
  let activeSef = params.initialSefUnits;
  let currentPrice = INITIAL_PRICE;
  let lastFreshCutMonth = -999;
  let priceGrowthStreak = 0;
  let previousPrice = INITIAL_PRICE;

  results.push({
    month: 0, totalLocked, liquidTokens, liquidityPct: (liquidTokens / TOTAL_SUPPLY) * 100,
    mazavegeProduced: 0, mazavegeFishProduced: 0, mazavegeFeedProduced: 0,
    mazavegeConsumed: 0, mazavegeFishConsumed: 0, mazavegeFeedConsumed: 0,
    mazavegeRevenue: 0, mazavegeFishRevenue: 0, mazavegeFeedRevenue: 0,
    mazavegeCarbonCredit: 0, mazavegeFishCarbonCredit: 0, mazavegeFeedCarbonCredit: 0,
    mazavegeProteinCredit: 0, mazavegeFishProteinCredit: 0, mazavegeFeedProteinCredit: 0,
    carbonBurn: 0, proteinBurn: 0, sefCreditBurn: 0, totalBurn: 0,
    cumulativeBurn: 0, cumulativeBurnPct: 0,
    activeSefUnits: activeSef, monthlyProduction: 0,
    carbonCreditsGenerated: 0, proteinCreditsGenerated: 0, sefCreditsGenerated: 0,
    monthlyRevenue: 0, mvtRevenue: 0,
    theoreticalPrice: INITIAL_PRICE,
    liquidityConsumed: 0, liquidityReleased: 0, netLiquidityChange: 0,
    monthlyBurnRate: 0, netDeflationRate: 0, freshCutScore: 0,
  });

  for (let month = 1; month <= params.simulationMonths; month++) {
    activeSef = Math.min(activeSef + params.monthlySefBuild, MAX_SEF_UNITS);
    const monthlyProduction = activeSef * params.sefProductionKg;

    const mazavegeProduced = monthlyProduction * (params.mazavegeAllocPct / 100);
    const mazavegeFishProduced = monthlyProduction * (params.mazavegeFishAllocPct / 100);
    const mazavegeFeedProduced = monthlyProduction * (feedAllocPct / 100);

    const mazavegeConsumed = mazavegeProduced * (params.mazavegeConsumptionPct / 100);
    const mazavegeFishConsumed = mazavegeFishProduced * (params.mazavegeFishConsumptionPct / 100);
    const mazavegeFeedConsumed = mazavegeFeedProduced * (params.mazavegeFeedConsumptionPct / 100);
    const totalConsumed = mazavegeConsumed + mazavegeFishConsumed + mazavegeFeedConsumed;

    const mazavegeRev = mazavegeConsumed * params.mazavegeUnitPrice;
    const mazavegeFishRev = mazavegeFishConsumed * params.mazavegeFishUnitPrice;
    const mazavegeFeedRev = mazavegeFeedConsumed * params.mazavegeFeedUnitPrice;
    const baseRevenue = mazavegeRev + mazavegeFishRev + mazavegeFeedRev;
    const growthMultiplier = Math.pow(1 + params.revenueGrowthRate / 100, month - 1);
    const adjustedRevenue = baseRevenue * growthMultiplier;
    const mvtRevenue = adjustedRevenue * (params.mvtPaymentRatio / 100);

    const mazavegeCarbonCreditTons = (mazavegeConsumed * params.co2AbsorptionRate * PRODUCT_CARBON_FACTOR.mazavege) / 1000;
    const mazavegeFishCarbonCreditTons = (mazavegeFishConsumed * params.co2AbsorptionRate * PRODUCT_CARBON_FACTOR.mazavegeFish) / 1000;
    const mazavegeFeedCarbonCreditTons = (mazavegeFeedConsumed * params.co2AbsorptionRate * PRODUCT_CARBON_FACTOR.mazavegeFeed) / 1000;
    const totalCarbonCreditTons = mazavegeCarbonCreditTons + mazavegeFishCarbonCreditTons + mazavegeFeedCarbonCreditTons;
    const totalCarbonCreditValue = totalCarbonCreditTons * params.co2MarketPrice;
    const carbonBurn = Math.floor(totalCarbonCreditValue / (currentPrice * CARBON_CREDIT_RATIO));

    const proteinRatio = params.proteinContentPct / 100;
    const mazavegeProteinCreditValue = mazavegeConsumed * proteinRatio * PRODUCT_PROTEIN_VALUE.mazavege;
    const mazavegeFishProteinCreditValue = mazavegeFishConsumed * proteinRatio * PRODUCT_PROTEIN_VALUE.mazavegeFish;
    const mazavegeFeedProteinCreditValue = mazavegeFeedConsumed * proteinRatio * PRODUCT_PROTEIN_VALUE.mazavegeFeed;
    const totalProteinCreditValue = mazavegeProteinCreditValue + mazavegeFishProteinCreditValue + mazavegeFeedProteinCreditValue;
    const proteinBurn = Math.floor(totalProteinCreditValue / (currentPrice * PROTEIN_CREDIT_RATIO));

    const newSefThisMonth = Math.min(params.monthlySefBuild, MAX_SEF_UNITS - (activeSef - params.monthlySefBuild));
    const sefCreditValue = newSefThisMonth * params.sefProductionKg * params.co2AbsorptionRate / 1000 * params.co2MarketPrice * 0.1;
    const sefCreditBurn = Math.floor(sefCreditValue / currentPrice);

    let totalBurnThisMonth = carbonBurn + proteinBurn + sefCreditBurn;
    const mvtPaymentBurn = Math.floor(mvtRevenue * 0.02 / currentPrice);
    totalBurnThisMonth += mvtPaymentBurn;
    totalBurnThisMonth = Math.min(totalBurnThisMonth, Math.floor(liquidTokens * 0.2));

    liquidTokens = Math.max(liquidTokens - totalBurnThisMonth, 0);
    cumulativeBurn += totalBurnThisMonth;
    const cumulativeBurnPct = (cumulativeBurn / TOTAL_SUPPLY) * 100;

    const liquidityConsumed = Math.floor(mvtRevenue / currentPrice);
    const burnLinkedRelease = Math.floor(totalBurnThisMonth * params.releaseKFactor);
    const demandRelease = Math.max(0, liquidityConsumed - liquidTokens * 0.01);
    const liquidityReleased = Math.min(burnLinkedRelease, Math.max(demandRelease, burnLinkedRelease * 0.5), totalLocked);
    liquidTokens += liquidityReleased;
    totalLocked -= liquidityReleased;
    const netLiquidityChange = liquidityReleased - totalBurnThisMonth;

    const supplyRatio = INITIAL_LIQUIDITY / Math.max(liquidTokens, 1);
    currentPrice = INITIAL_PRICE * Math.pow(supplyRatio, 0.7);

    let freshCutScore = 0;
    const priceMultiple = currentPrice / INITIAL_PRICE;
    if (priceMultiple >= 2) freshCutScore += Math.min(30, (priceMultiple - 1) * 10);
    if (cumulativeBurnPct >= 0.5) freshCutScore += Math.min(25, cumulativeBurnPct * 5);
    const sefProgress = activeSef / MAX_SEF_UNITS;
    freshCutScore += sefProgress * 20;
    const monthsSinceLastFC = month - lastFreshCutMonth;
    if (monthsSinceLastFC >= 12) freshCutScore += Math.min(15, (monthsSinceLastFC - 12) * 1.5);
    if (currentPrice > previousPrice) { priceGrowthStreak++; } else { priceGrowthStreak = 0; }
    freshCutScore += Math.min(10, priceGrowthStreak * 2);
    freshCutScore = Math.min(100, Math.round(freshCutScore));

    if (freshCutScore >= 70 && monthsSinceLastFC >= 6) {
      const confidence: "high" | "medium" | "low" = freshCutScore >= 85 ? "high" : freshCutScore >= 75 ? "medium" : "low";
      const suggestedReleasePct = Math.min(5, 1 + (freshCutScore - 70) * 0.1);
      let reason = "";
      if (priceMultiple >= 3) reason += `価格が${priceMultiple.toFixed(1)}倍に到達。`;
      if (cumulativeBurnPct >= 1) reason += `累積バーン率${cumulativeBurnPct.toFixed(2)}%。`;
      if (sefProgress >= 0.1) reason += `SEF進捗${(sefProgress * 100).toFixed(1)}%。`;
      if (priceGrowthStreak >= 3) reason += `${priceGrowthStreak}ヶ月連続価格上昇中。`;
      const releaseTokens = totalLocked * (suggestedReleasePct / 100);
      const priceImpact = -(releaseTokens / liquidTokens) * 100;
      freshCutRecommendations.push({ month, trigger: "auto", reason: reason || "複合条件達成", confidence, suggestedReleasePct, priceAtPoint: currentPrice, burnRateAtPoint: cumulativeBurnPct, sefAtPoint: activeSef, impact: `解放${formatNumber(releaseTokens)}枚 → 短期価格影響 約${priceImpact.toFixed(1)}%` });
      lastFreshCutMonth = month;
    }
    previousPrice = currentPrice;

    const monthlyBurnRate = (liquidTokens + totalBurnThisMonth) > 0 ? (totalBurnThisMonth / (liquidTokens + totalBurnThisMonth)) * 100 : 0;
    const netDeflation = (liquidTokens + totalBurnThisMonth) > 0 ? ((totalBurnThisMonth - liquidityReleased) / (liquidTokens + totalBurnThisMonth)) * 100 : 0;

    results.push({
      month, totalLocked, liquidTokens, liquidityPct: (liquidTokens / TOTAL_SUPPLY) * 100,
      mazavegeProduced, mazavegeFishProduced, mazavegeFeedProduced,
      mazavegeConsumed, mazavegeFishConsumed, mazavegeFeedConsumed,
      mazavegeRevenue: mazavegeRev * growthMultiplier, mazavegeFishRevenue: mazavegeFishRev * growthMultiplier, mazavegeFeedRevenue: mazavegeFeedRev * growthMultiplier,
      mazavegeCarbonCredit: mazavegeCarbonCreditTons, mazavegeFishCarbonCredit: mazavegeFishCarbonCreditTons, mazavegeFeedCarbonCredit: mazavegeFeedCarbonCreditTons,
      mazavegeProteinCredit: mazavegeProteinCreditValue, mazavegeFishProteinCredit: mazavegeFishProteinCreditValue, mazavegeFeedProteinCredit: mazavegeFeedProteinCreditValue,
      carbonBurn, proteinBurn, sefCreditBurn: sefCreditBurn + mvtPaymentBurn, totalBurn: totalBurnThisMonth,
      cumulativeBurn, cumulativeBurnPct,
      activeSefUnits: activeSef, monthlyProduction,
      carbonCreditsGenerated: totalCarbonCreditTons, proteinCreditsGenerated: totalConsumed * proteinRatio, sefCreditsGenerated: newSefThisMonth,
      monthlyRevenue: adjustedRevenue, mvtRevenue,
      theoreticalPrice: currentPrice,
      liquidityConsumed, liquidityReleased, netLiquidityChange,
      monthlyBurnRate, netDeflationRate: netDeflation, freshCutScore,
    });
  }
  return { data: results, freshCutRecommendations };
}

export function formatNumber(n: number, decimals = 0): string {
  if (Math.abs(n) >= 1_000_000_000) return (n / 1_000_000_000).toFixed(decimals) + "B";
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(decimals) + "M";
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(decimals) + "K";
  return n.toFixed(decimals);
}
export function formatPrice(n: number): string {
  if (n >= 1000) return "$" + n.toFixed(0);
  if (n >= 100) return "$" + n.toFixed(1);
  if (n >= 1) return "$" + n.toFixed(2);
  if (n >= 0.01) return "$" + n.toFixed(4);
  return "$" + n.toFixed(6);
}
export function formatPercent(n: number): string { return n.toFixed(2) + "%"; }
export function formatFullNumber(n: number): string { return new Intl.NumberFormat("ja-JP").format(Math.round(n)); }
