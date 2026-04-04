/**
 * MVT Platform Simulation Engine v6
 *
 * 設計思想の転換 (v6):
 *   - SEF生産 → 3製品(マザベジ/マザベジフィッシュ/マザベジ餌)に配分
 *   - 各製品が「消費」されて初めてクレジットが発行
 *   - クレジット発行 → MVTバーン
 *
 * フロー:
 *   SEF生産(kg) → 製品配分 → 消費 → カーボン/プロテインクレジット発行 → MVTバーン
 *
 * 固定値:
 *   - MVT初期価格: $1
 *   - 初期流動性: 5,000,000枚
 *   - 総発行枚数: 100億枚
 *   - 1 MVTあたりのクレジット配分: カーボン0.6 / プロテイン0.4
 *
 * 3つの製品:
 *   1. マザベジ — 藻類由来の食品 (人間向け)
 *   2. マザベジフィッシュ — 藻類飼料で育てた魚 (人間向け)
 *   3. マザベジ餌 — 養殖・畜産用飼料
 */

// ===== Constants (Fixed) =====
export const TOTAL_SUPPLY = 10_000_000_000; // 100億枚
export const INITIAL_PRICE = 1.0; // $1 固定
export const INITIAL_LIQUIDITY = 5_000_000; // 500万枚 固定
export const INITIAL_LOCKED = TOTAL_SUPPLY - INITIAL_LIQUIDITY; // 99.95%ロック
export const MAX_SEF_UNITS = 30_000;

// 1 MVTあたりのクレジット配分
export const CARBON_CREDIT_RATIO = 0.6; // カーボンクレジット配分
export const PROTEIN_CREDIT_RATIO = 0.4; // プロテインクレジット配分

// 製品別カーボンクレジット係数
export const PRODUCT_CARBON_FACTOR = {
  mazavege: 1.0,       // 直接消費 → フル計上
  mazavegeFish: 0.7,   // 飼料変換効率を考慮
  mazavegeFeed: 0.5,   // 間接消費のため割引
} as const;

// 製品別プロテインクレジット単価 (USD/kg protein)
export const PRODUCT_PROTEIN_VALUE = {
  mazavege: 0.80,       // 高付加価値の人間向け食品
  mazavegeFish: 0.60,   // 魚由来タンパク質
  mazavegeFeed: 0.30,   // 飼料としての価値
} as const;

// ===== Period Presets =====
export interface PeriodPreset {
  label: string;
  months: number;
  shortLabel: string;
}

export const PERIOD_PRESETS: PeriodPreset[] = [
  { label: "1週間", months: 1, shortLabel: "1W" },
  { label: "1ヶ月", months: 1, shortLabel: "1M" },
  { label: "1年", months: 12, shortLabel: "1Y" },
  { label: "10年", months: 120, shortLabel: "10Y" },
  { label: "100年", months: 1200, shortLabel: "100Y" },
];

// ===== Parameter Types =====
export interface SimulationParams {
  // 期間
  simulationMonths: number;

  // === SEF関連 ===
  initialSefUnits: number;       // 初期SEF台数
  monthlySefBuild: number;       // 月間SEF建設数
  sefProductionKg: number;       // SEF1基あたり月間藻類生産量 (kg)

  // === 製品配分 (合計100%) ===
  mazavegeAllocPct: number;      // マザベジ配分率 (%)
  mazavegeFishAllocPct: number;  // マザベジフィッシュ配分率 (%)
  // マザベジ餌 = 100 - mazavegeAllocPct - mazavegeFishAllocPct (自動算出)

  // === 製品消費率 ===
  mazavegeConsumptionPct: number;     // マザベジ月間消費率 (%)
  mazavegeFishConsumptionPct: number; // マザベジフィッシュ月間消費率 (%)
  mazavegeFeedConsumptionPct: number; // マザベジ餌月間消費率 (%)

  // === 製品単価 ===
  mazavegeUnitPrice: number;      // マザベジ単価 (USD/kg)
  mazavegeFishUnitPrice: number;  // マザベジフィッシュ単価 (USD/kg)
  mazavegeFeedUnitPrice: number;  // マザベジ餌単価 (USD/kg)

  // === 売上関連 ===
  mvtPaymentRatio: number;       // MVT決済比率 (%)
  revenueGrowthRate: number;     // 月間売上成長率 (%)

  // === 市場環境 ===
  co2MarketPrice: number;        // CO₂クレジット市場価格 (USD/トン)

  // === 藻類特性 ===
  co2AbsorptionRate: number;     // 藻類1kgあたりCO₂吸収量 (kg)
  proteinContentPct: number;     // タンパク質含有率 (%)

  // === バーン連動解放係数 ===
  releaseKFactor: number;        // R ≤ k × B (k < 1)
}

export const DEFAULT_PARAMS: SimulationParams = {
  simulationMonths: 120,

  // SEF: 初期50台、月5台建設、1基あたり月3トン生産
  initialSefUnits: 50,
  monthlySefBuild: 5,
  sefProductionKg: 3000,

  // 製品配分: マザベジ40%, フィッシュ30%, 餌30%
  mazavegeAllocPct: 40,
  mazavegeFishAllocPct: 30,
  // 餌 = 30% (自動)

  // 製品消費率: 各90%（初期は生産の9割が消費される）
  mazavegeConsumptionPct: 90,
  mazavegeFishConsumptionPct: 85,
  mazavegeFeedConsumptionPct: 95,

  // 製品単価
  mazavegeUnitPrice: 15,     // $15/kg（健康食品として高単価）
  mazavegeFishUnitPrice: 8,  // $8/kg（魚介類の市場価格）
  mazavegeFeedUnitPrice: 3,  // $3/kg（飼料としての価格）

  // 売上: MVT決済30%、月5%成長
  mvtPaymentRatio: 30,
  revenueGrowthRate: 5,

  // CO₂市場: $30/トン (EU-ETS参考)
  co2MarketPrice: 30,

  // 藻類特性
  co2AbsorptionRate: 1.83,
  proteinContentPct: 60,

  // バーン連動: 70%永久消滅
  releaseKFactor: 0.3,
};

// ===== Recommendation Reasons =====
export interface ParamRecommendation {
  key: keyof SimulationParams;
  reason: string;
  rationale: string;
}

export const PARAM_RECOMMENDATIONS: Record<string, ParamRecommendation> = {
  initialSefUnits: {
    key: "initialSefUnits",
    reason: "50台 — パイロットフェーズの現実的な出発点",
    rationale: "最終目標30,000台に対し、50台は技術検証と初期運用を行うパイロットフェーズとして現実的です。",
  },
  monthlySefBuild: {
    key: "monthlySefBuild",
    reason: "月5台 — 製造・設置リードタイムを考慮した堅実なペース",
    rationale: "SEF1基の建設には用地確保・製造・設置・試運転が必要です。月5台は品質管理を維持しながら拡大できる現実的な数値です。",
  },
  sefProductionKg: {
    key: "sefProductionKg",
    reason: "3,000 kg/月 — SEF1基の標準生産能力",
    rationale: "SEF1基あたり月間3トンの藻類生産は、工業的な微細藻類培養施設の標準的な生産量です。",
  },
  mazavegeAllocPct: {
    key: "mazavegeAllocPct",
    reason: "40% — 高付加価値食品への重点配分",
    rationale: "マザベジは最も単価が高い製品です。40%を食品向けに配分することで売上とプロテインクレジットを最大化します。",
  },
  mazavegeFishAllocPct: {
    key: "mazavegeFishAllocPct",
    reason: "30% — 養殖魚の飼料需要に対応",
    rationale: "マザベジフィッシュは持続可能な水産業として注目されています。30%で安定的な魚生産を維持します。",
  },
  mazavegeConsumptionPct: {
    key: "mazavegeConsumptionPct",
    reason: "90% — 健康食品市場の高い需要",
    rationale: "スーパーフードとしての藻類食品は需要が高く、生産量の90%が消費される想定です。",
  },
  mazavegeFishConsumptionPct: {
    key: "mazavegeFishConsumptionPct",
    reason: "85% — 養殖サイクルを考慮した消費率",
    rationale: "魚の養殖には育成期間が必要で、飼料投入から出荷まで時間差があるため85%に設定。",
  },
  mazavegeFeedConsumptionPct: {
    key: "mazavegeFeedConsumptionPct",
    reason: "95% — 飼料は即時消費される",
    rationale: "養殖・畜産飼料は生産後すぐに使用されるため、消費率が最も高くなります。",
  },
  mazavegeUnitPrice: {
    key: "mazavegeUnitPrice",
    reason: "$15/kg — プレミアム健康食品の市場価格",
    rationale: "スピルリナ・クロレラ由来のスーパーフード製品は$10-30/kgの価格帯です。$15は競争力ある価格設定です。",
  },
  mazavegeFishUnitPrice: {
    key: "mazavegeFishUnitPrice",
    reason: "$8/kg — 持続可能な養殖魚の市場価格",
    rationale: "サステナブル養殖魚は通常の魚よりプレミアム価格で取引されます。$8/kgは市場平均として妥当です。",
  },
  mazavegeFeedUnitPrice: {
    key: "mazavegeFeedUnitPrice",
    reason: "$3/kg — 高品質飼料の市場価格",
    rationale: "従来の魚粉飼料($1.5-2/kg)よりは高いが、栄養価とサステナビリティで差別化されたプレミアム飼料価格です。",
  },
  mvtPaymentRatio: {
    key: "mvtPaymentRatio",
    reason: "30% — MVT決済の初期普及率",
    rationale: "全売上の30%がMVTで決済されると想定。MVT決済時はバーン率が高いため、デフレ圧力に寄与します。",
  },
  revenueGrowthRate: {
    key: "revenueGrowthRate",
    reason: "月5% — 持続可能な成長率",
    rationale: "月5%の成長率は年間約80%の成長に相当。スタートアップの初期フェーズとして達成可能な水準です。",
  },
  co2MarketPrice: {
    key: "co2MarketPrice",
    reason: "$30/トン — グローバル平均に近い水準",
    rationale: "EU-ETSは€50-100/トンですが、ボランタリー市場は$5-50/トンと幅があります。$30は保守的な平均です。",
  },
  co2AbsorptionRate: {
    key: "co2AbsorptionRate",
    reason: "1.83 kg — 微細藻類の科学的CO₂吸収効率",
    rationale: "クロレラ等の微細藻類は1kgの生産に約1.83kgのCO₂を光合成で固定します。",
  },
  proteinContentPct: {
    key: "proteinContentPct",
    reason: "60% — スピルリナ・クロレラの標準含有率",
    rationale: "微細藻類のタンパク質含有率は55〜70%。60%は代表的な値です。",
  },
  releaseKFactor: {
    key: "releaseKFactor",
    reason: "k=0.3 — バーンの70%が永久消滅",
    rationale: "R ≤ k × B (k=0.3) により、70%以上が永久消滅。デフレ圧力を常に維持します。",
  },
};

// ===== Fresh-cut Recommendation =====
export interface FreshCutRecommendation {
  month: number;
  trigger: string;
  reason: string;
  confidence: "high" | "medium" | "low";
  suggestedReleasePct: number;
  priceAtPoint: number;
  burnRateAtPoint: number;
  sefAtPoint: number;
  impact: string;
}

// ===== Monthly Data Point =====
export interface MonthlyData {
  month: number;

  // Supply
  totalLocked: number;
  liquidTokens: number;
  liquidityPct: number;

  // 製品別生産・消費
  mazavegeProduced: number;      // マザベジ生産量 (kg)
  mazavegeFishProduced: number;  // マザベジフィッシュ生産量 (kg)
  mazavegeFeedProduced: number;  // マザベジ餌生産量 (kg)
  mazavegeConsumed: number;      // マザベジ消費量 (kg)
  mazavegeFishConsumed: number;  // マザベジフィッシュ消費量 (kg)
  mazavegeFeedConsumed: number;  // マザベジ餌消費量 (kg)

  // 製品別売上
  mazavegeRevenue: number;
  mazavegeFishRevenue: number;
  mazavegeFeedRevenue: number;

  // 製品別クレジット発行
  mazavegeCarbonCredit: number;
  mazavegeFishCarbonCredit: number;
  mazavegeFeedCarbonCredit: number;
  mazavegeProteinCredit: number;
  mazavegeFishProteinCredit: number;
  mazavegeFeedProteinCredit: number;

  // Burns by driver
  carbonBurn: number;
  proteinBurn: number;
  sefCreditBurn: number;
  totalBurn: number;

  // Cumulative
  cumulativeBurn: number;
  cumulativeBurnPct: number;

  // SEF
  activeSefUnits: number;
  monthlyProduction: number; // kg (total)

  // Credits generated (totals)
  carbonCreditsGenerated: number;
  proteinCreditsGenerated: number;
  sefCreditsGenerated: number;

  // Revenue & Sales
  monthlyRevenue: number;
  mvtRevenue: number;

  // Price
  theoreticalPrice: number;

  // Liquidity flow
  liquidityConsumed: number;
  liquidityReleased: number;
  netLiquidityChange: number;

  // Rates
  monthlyBurnRate: number;
  netDeflationRate: number;

  // Fresh-cut recommendation score (0-100)
  freshCutScore: number;
}

// ===== Helper: マザベジ餌の配分率を算出 =====
export function getMazavegeFeedAllocPct(params: SimulationParams): number {
  return Math.max(0, 100 - params.mazavegeAllocPct - params.mazavegeFishAllocPct);
}

// ===== Simulation Engine =====
export function runSimulation(params: SimulationParams): {
  data: MonthlyData[];
  freshCutRecommendations: FreshCutRecommendation[];
} {
  const results: MonthlyData[] = [];
  const freshCutRecommendations: FreshCutRecommendation[] = [];

  const feedAllocPct = getMazavegeFeedAllocPct(params);

  // Initial state (fixed)
  let liquidTokens = INITIAL_LIQUIDITY;
  let totalLocked = INITIAL_LOCKED;
  let cumulativeBurn = 0;
  let activeSef = params.initialSefUnits;

  // Price starts at $1
  let currentPrice = INITIAL_PRICE;

  // Track for fresh-cut analysis
  let lastFreshCutMonth = -999;
  let priceGrowthStreak = 0;
  let previousPrice = INITIAL_PRICE;

  // Month 0
  results.push({
    month: 0,
    totalLocked,
    liquidTokens,
    liquidityPct: (liquidTokens / TOTAL_SUPPLY) * 100,
    mazavegeProduced: 0,
    mazavegeFishProduced: 0,
    mazavegeFeedProduced: 0,
    mazavegeConsumed: 0,
    mazavegeFishConsumed: 0,
    mazavegeFeedConsumed: 0,
    mazavegeRevenue: 0,
    mazavegeFishRevenue: 0,
    mazavegeFeedRevenue: 0,
    mazavegeCarbonCredit: 0,
    mazavegeFishCarbonCredit: 0,
    mazavegeFeedCarbonCredit: 0,
    mazavegeProteinCredit: 0,
    mazavegeFishProteinCredit: 0,
    mazavegeFeedProteinCredit: 0,
    carbonBurn: 0,
    proteinBurn: 0,
    sefCreditBurn: 0,
    totalBurn: 0,
    cumulativeBurn: 0,
    cumulativeBurnPct: 0,
    activeSefUnits: activeSef,
    monthlyProduction: 0,
    carbonCreditsGenerated: 0,
    proteinCreditsGenerated: 0,
    sefCreditsGenerated: 0,
    monthlyRevenue: 0,
    mvtRevenue: 0,
    theoreticalPrice: INITIAL_PRICE,
    liquidityConsumed: 0,
    liquidityReleased: 0,
    netLiquidityChange: 0,
    monthlyBurnRate: 0,
    netDeflationRate: 0,
    freshCutScore: 0,
  });

  for (let month = 1; month <= params.simulationMonths; month++) {
    // === SEF Growth ===
    activeSef = Math.min(activeSef + params.monthlySefBuild, MAX_SEF_UNITS);

    // === Total Production ===
    const monthlyProduction = activeSef * params.sefProductionKg;

    // ============================================================
    // 製品配分: SEF生産量を3製品に振り分け
    // ============================================================
    const mazavegeProduced = monthlyProduction * (params.mazavegeAllocPct / 100);
    const mazavegeFishProduced = monthlyProduction * (params.mazavegeFishAllocPct / 100);
    const mazavegeFeedProduced = monthlyProduction * (feedAllocPct / 100);

    // ============================================================
    // 製品消費: 各製品が実際に消費される量
    // クレジットは消費されて初めて発行される
    // ============================================================
    const mazavegeConsumed = mazavegeProduced * (params.mazavegeConsumptionPct / 100);
    const mazavegeFishConsumed = mazavegeFishProduced * (params.mazavegeFishConsumptionPct / 100);
    const mazavegeFeedConsumed = mazavegeFeedProduced * (params.mazavegeFeedConsumptionPct / 100);

    const totalConsumed = mazavegeConsumed + mazavegeFishConsumed + mazavegeFeedConsumed;

    // ============================================================
    // 製品別売上
    // ============================================================
    const mazavegeRev = mazavegeConsumed * params.mazavegeUnitPrice;
    const mazavegeFishRev = mazavegeFishConsumed * params.mazavegeFishUnitPrice;
    const mazavegeFeedRev = mazavegeFeedConsumed * params.mazavegeFeedUnitPrice;
    const monthlyRevenue = mazavegeRev + mazavegeFishRev + mazavegeFeedRev;

    // 売上成長率を適用（累積的に月間売上が成長）
    const growthMultiplier = Math.pow(1 + params.revenueGrowthRate / 100, month - 1);
    const adjustedRevenue = monthlyRevenue * growthMultiplier;
    const mvtRevenue = adjustedRevenue * (params.mvtPaymentRatio / 100);

    // ============================================================
    // カーボンクレジット発行 (製品別)
    // 消費されたkg × CO₂吸収率 × 製品別係数 → CO₂トン → 市場価格
    // ============================================================
    const mazavegeCarbonCreditTons = (mazavegeConsumed * params.co2AbsorptionRate * PRODUCT_CARBON_FACTOR.mazavege) / 1000;
    const mazavegeFishCarbonCreditTons = (mazavegeFishConsumed * params.co2AbsorptionRate * PRODUCT_CARBON_FACTOR.mazavegeFish) / 1000;
    const mazavegeFeedCarbonCreditTons = (mazavegeFeedConsumed * params.co2AbsorptionRate * PRODUCT_CARBON_FACTOR.mazavegeFeed) / 1000;

    const totalCarbonCreditTons = mazavegeCarbonCreditTons + mazavegeFishCarbonCreditTons + mazavegeFeedCarbonCreditTons;
    const totalCarbonCreditValue = totalCarbonCreditTons * params.co2MarketPrice;

    // カーボンバーン: クレジット価値 / (現在価格 × カーボン配分率)
    const carbonBurn = Math.floor(
      totalCarbonCreditValue / (currentPrice * CARBON_CREDIT_RATIO)
    );

    // ============================================================
    // プロテインクレジット発行 (製品別)
    // 消費されたkg × タンパク質含有率 × 製品別単価
    // ============================================================
    const proteinRatio = params.proteinContentPct / 100;
    const mazavegeProteinCreditValue = mazavegeConsumed * proteinRatio * PRODUCT_PROTEIN_VALUE.mazavege;
    const mazavegeFishProteinCreditValue = mazavegeFishConsumed * proteinRatio * PRODUCT_PROTEIN_VALUE.mazavegeFish;
    const mazavegeFeedProteinCreditValue = mazavegeFeedConsumed * proteinRatio * PRODUCT_PROTEIN_VALUE.mazavegeFeed;

    const totalProteinCreditValue = mazavegeProteinCreditValue + mazavegeFishProteinCreditValue + mazavegeFeedProteinCreditValue;

    // プロテインバーン: クレジット価値 / (現在価格 × プロテイン配分率)
    const proteinBurn = Math.floor(
      totalProteinCreditValue / (currentPrice * PROTEIN_CREDIT_RATIO)
    );

    // ============================================================
    // SEFクレジット (新規建設分のバーン)
    // ============================================================
    const newSefThisMonth = Math.min(params.monthlySefBuild, MAX_SEF_UNITS - (activeSef - params.monthlySefBuild));
    const sefCreditValue = newSefThisMonth * params.sefProductionKg * params.co2AbsorptionRate / 1000 * params.co2MarketPrice * 0.1;
    const sefCreditBurn = Math.floor(sefCreditValue / currentPrice);

    // === Total Burn ===
    let totalBurnThisMonth = carbonBurn + proteinBurn + sefCreditBurn;

    // === MVT決済バーン (売上連動) ===
    const mvtPaymentBurn = Math.floor(mvtRevenue * 0.02 / currentPrice);
    totalBurnThisMonth += mvtPaymentBurn;

    // Cap: 流動トークンの20%まで（流動性枯渇防止）
    totalBurnThisMonth = Math.min(totalBurnThisMonth, Math.floor(liquidTokens * 0.2));

    // Apply burn
    liquidTokens = Math.max(liquidTokens - totalBurnThisMonth, 0);
    cumulativeBurn += totalBurnThisMonth;
    const cumulativeBurnPct = (cumulativeBurn / TOTAL_SUPPLY) * 100;

    // ============================================================
    // 流動性管理 (自動算出)
    // ============================================================
    const liquidityConsumed = Math.floor(mvtRevenue / currentPrice);
    const burnLinkedRelease = Math.floor(totalBurnThisMonth * params.releaseKFactor);
    const demandRelease = Math.max(0, liquidityConsumed - liquidTokens * 0.01);
    const liquidityReleased = Math.min(
      burnLinkedRelease,
      Math.max(demandRelease, burnLinkedRelease * 0.5),
      totalLocked
    );

    liquidTokens += liquidityReleased;
    totalLocked -= liquidityReleased;
    const netLiquidityChange = liquidityReleased - totalBurnThisMonth;

    // ============================================================
    // 価格計算
    // ============================================================
    const supplyRatio = INITIAL_LIQUIDITY / Math.max(liquidTokens, 1);
    currentPrice = INITIAL_PRICE * Math.pow(supplyRatio, 0.7);

    // ============================================================
    // フレッシュカット推奨スコア (0-100)
    // ============================================================
    let freshCutScore = 0;

    const priceMultiple = currentPrice / INITIAL_PRICE;
    if (priceMultiple >= 2) freshCutScore += Math.min(30, (priceMultiple - 1) * 10);

    if (cumulativeBurnPct >= 0.5) freshCutScore += Math.min(25, cumulativeBurnPct * 5);

    const sefProgress = activeSef / MAX_SEF_UNITS;
    freshCutScore += sefProgress * 20;

    const monthsSinceLastFC = month - lastFreshCutMonth;
    if (monthsSinceLastFC >= 12) freshCutScore += Math.min(15, (monthsSinceLastFC - 12) * 1.5);

    if (currentPrice > previousPrice) {
      priceGrowthStreak++;
    } else {
      priceGrowthStreak = 0;
    }
    freshCutScore += Math.min(10, priceGrowthStreak * 2);

    freshCutScore = Math.min(100, Math.round(freshCutScore));

    // フレッシュカット推奨の生成
    if (freshCutScore >= 70 && monthsSinceLastFC >= 6) {
      const confidence: "high" | "medium" | "low" =
        freshCutScore >= 85 ? "high" : freshCutScore >= 75 ? "medium" : "low";

      const suggestedReleasePct = Math.min(5, 1 + (freshCutScore - 70) * 0.1);

      let reason = "";
      if (priceMultiple >= 3) reason += `価格が${priceMultiple.toFixed(1)}倍に到達。`;
      if (cumulativeBurnPct >= 1) reason += `累積バーン率${cumulativeBurnPct.toFixed(2)}%。`;
      if (sefProgress >= 0.1) reason += `SEF進捗${(sefProgress * 100).toFixed(1)}%。`;
      if (priceGrowthStreak >= 3) reason += `${priceGrowthStreak}ヶ月連続価格上昇中。`;

      const releaseTokens = totalLocked * (suggestedReleasePct / 100);
      const priceImpact = -(releaseTokens / liquidTokens) * 100;

      freshCutRecommendations.push({
        month,
        trigger: "auto",
        reason: reason || "複合条件達成",
        confidence,
        suggestedReleasePct,
        priceAtPoint: currentPrice,
        burnRateAtPoint: cumulativeBurnPct,
        sefAtPoint: activeSef,
        impact: `解放${formatNumber(releaseTokens)}枚 → 短期価格影響 約${priceImpact.toFixed(1)}%`,
      });

      lastFreshCutMonth = month;
    }

    previousPrice = currentPrice;

    // Rates
    const monthlyBurnRate = (liquidTokens + totalBurnThisMonth) > 0
      ? (totalBurnThisMonth / (liquidTokens + totalBurnThisMonth)) * 100
      : 0;
    const netDeflation = (liquidTokens + totalBurnThisMonth) > 0
      ? ((totalBurnThisMonth - liquidityReleased) / (liquidTokens + totalBurnThisMonth)) * 100
      : 0;

    results.push({
      month,
      totalLocked,
      liquidTokens,
      liquidityPct: (liquidTokens / TOTAL_SUPPLY) * 100,

      // 製品別生産・消費
      mazavegeProduced,
      mazavegeFishProduced,
      mazavegeFeedProduced,
      mazavegeConsumed,
      mazavegeFishConsumed,
      mazavegeFeedConsumed,

      // 製品別売上
      mazavegeRevenue: mazavegeRev * growthMultiplier,
      mazavegeFishRevenue: mazavegeFishRev * growthMultiplier,
      mazavegeFeedRevenue: mazavegeFeedRev * growthMultiplier,

      // 製品別クレジット
      mazavegeCarbonCredit: mazavegeCarbonCreditTons,
      mazavegeFishCarbonCredit: mazavegeFishCarbonCreditTons,
      mazavegeFeedCarbonCredit: mazavegeFeedCarbonCreditTons,
      mazavegeProteinCredit: mazavegeProteinCreditValue,
      mazavegeFishProteinCredit: mazavegeFishProteinCreditValue,
      mazavegeFeedProteinCredit: mazavegeFeedProteinCreditValue,

      // Burns
      carbonBurn,
      proteinBurn,
      sefCreditBurn: sefCreditBurn + mvtPaymentBurn,
      totalBurn: totalBurnThisMonth,
      cumulativeBurn,
      cumulativeBurnPct,

      // SEF
      activeSefUnits: activeSef,
      monthlyProduction,

      // Credits totals
      carbonCreditsGenerated: totalCarbonCreditTons,
      proteinCreditsGenerated: totalConsumed * proteinRatio,
      sefCreditsGenerated: newSefThisMonth,

      // Revenue
      monthlyRevenue: adjustedRevenue,
      mvtRevenue,

      // Price
      theoreticalPrice: currentPrice,

      // Liquidity
      liquidityConsumed,
      liquidityReleased,
      netLiquidityChange,

      // Rates
      monthlyBurnRate,
      netDeflationRate: netDeflation,

      // FC
      freshCutScore,
    });
  }

  return { data: results, freshCutRecommendations };
}

// ===== Formatting Helpers =====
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

export function formatPercent(n: number): string {
  return n.toFixed(2) + "%";
}

export function formatFullNumber(n: number): string {
  return new Intl.NumberFormat("ja-JP").format(Math.round(n));
}
