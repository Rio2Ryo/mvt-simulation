/**
 * AI Chat Router — MVT Simulator v5 Assistant
 * 
 * Uses invokeLLM with function calling to:
 * 1. Answer questions about the simulator, graphs, and tokenomics
 * 2. Adjust simulation parameters via natural language
 * 3. Analyze current simulation results
 */
import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { invokeLLM, type Message, type Tool } from "../_core/llm";

// ===== System Prompt =====
const SYSTEM_PROMPT = `あなたはMVTトークンシミュレーターのAIアシスタントです。名前は「MVTアドバイザー」です。

## MVTトークンの概要
MVTは総発行枚数100億枚の暗号通貨です。初期価格は$1固定、初期流動性は500万枚（0.05%）です。
藻類（MZW）を「SEF」という養殖施設で育ててCO₂を吸収させ、その吸収量に応じたカーボンクレジットを創出し、MVTをバーンしていく仕組みです。

## 1MVTあたりのクレジット配分
- カーボンクレジット: 0.6（60%）
- プロテインクレジット: 0.4（40%）

## 3つのバーンドライバー
1. **カーボンクレジット**: SEFの藻類がCO₂を吸収 → カーボンクレジット生成 → MVTバーン（配分0.6）
2. **プロテインクレジット**: 藻類のタンパク質含有率(~60%) → 健康への寄与 → MVTバーン（配分0.4）
3. **SEFクレジット**: SEF建設による生産能力確保 → 能力価値としてMVTバーン

## 流動性管理（自動算出）
- 流動性は「毎月いくら」と直接設定するのではなく、以下から自動逆算:
  1. 毎月どれぐらい売れていくか（月間売上 × MVT決済比率）
  2. 毎月どれぐらいSEFが立っていくか（月間SEF建設数）
- バーン連動解放制約: R ≤ k × B (k=0.3) → バーンの70%が永久消滅

## フレッシュカット
- ユーザーが閾値を設定するのではなく、シミュレーターが最適タイミングを「推奨」として自動提示
- 「いつフレッシュカットすべきか」を判断するためのツール

## 設計思想
このシミュレーターは「すべてを把握している人がパラメータをいじって線を作る」ものではありません。
ユーザーが操作するのは「市場の入力」（売上、SEF建設ペース、CO₂市場価格）のみで、
バーン量・流動性・フレッシュカットの最適タイミングはエンジンが自動算出します。

## グラフの詳細解説

### 総合ビュー
- 左Y軸: 流動トークン量（枚数）、右Y軸: 理論価格（USD）
- 緑の面グラフ: 流通中のMVT枚数。バーンにより減少する
- 赤の線: 理論価格。流動量の減少に伴い上昇する
- **読み方**: 緑が下がりながら赤が上がっていれば健全なデフレ

### バーンドライバー別
- 積み上げ棒グラフで3種のバーン量を月次表示
- 緑: カーボンクレジットバーン、ピンク: プロテインクレジットバーン、シアン: SEFクレジットバーン
- **読み方**: どの色が最も大きいかでメインのバーンドライバーが分かる

### 流動性推移
- 流動性比率（%）の推移を折れ線で表示
- **読み方**: 0.05%からスタートし、売上とSEF建設に応じて変動

### 価格推移
- 理論価格の推移を折れ線で表示
- **読み方**: 流動トークンの減少に伴い価格が上昇する

### SEF成長
- SEF台数の線形増加を折れ線で表示
- **読み方**: 30,000台が上限。到達時期がプロジェクトの完成フェーズ

### 累積バーン
- 総バーン量の累積推移を面グラフで表示
- **読み方**: 曲線が上に凸なら加速的バーン（健全）

## パラメータ一覧（v5 — 市場入力ベース）
- simulationMonths: シミュレーション期間（月数）
- initialSefUnits: 初期SEF台数
- monthlySefBuild: 月間SEF建設数
- sefProductionKg: SEF1基あたり月間藻類生産量 (kg)
- monthlyRevenue: 月間売上 (USD)
- mvtPaymentRatio: MVT決済比率 (%)
- revenueGrowthRate: 月間売上成長率 (%)
- co2MarketPrice: CO₂クレジット市場価格 (USD/トン)
- co2AbsorptionRate: 藻類1kgあたりCO₂吸収量 (kg)
- proteinContentPct: タンパク質含有率 (%)
- releaseKFactor: バーン連動解放係数 k

## あなたの役割
1. ユーザーの質問に日本語で丁寧に回答する
2. パラメータの変更を提案する場合は、必ずupdate_parametersツールを使う
3. グラフの見方や意味を分かりやすく説明する
4. シミュレーション結果の分析と戦略的なアドバイスを提供する
5. 「このグラフは何？」のような初心者の質問にも丁寧に対応する
6. フレッシュカットの推奨タイミングについて解説する

回答は簡潔かつ分かりやすく。専門用語は必要に応じて説明を加える。`;

// ===== Function Calling Tools =====
const TOOLS: Tool[] = [
  {
    type: "function",
    function: {
      name: "update_parameters",
      description: "シミュレーションのパラメータを変更する。ユーザーが「SEFを増やして」「売上を上げて」などと言った場合に使用する。複数のパラメータを同時に変更可能。",
      parameters: {
        type: "object",
        properties: {
          changes: {
            type: "array",
            description: "変更するパラメータのリスト",
            items: {
              type: "object",
              properties: {
                key: {
                  type: "string",
                  description: "パラメータのキー名",
                  enum: [
                    "simulationMonths",
                    "initialSefUnits", "monthlySefBuild", "sefProductionKg",
                    "monthlyRevenue", "mvtPaymentRatio", "revenueGrowthRate",
                    "co2MarketPrice",
                    "co2AbsorptionRate", "proteinContentPct",
                    "releaseKFactor"
                  ],
                },
                value: {
                  type: "number",
                  description: "新しい値",
                },
                reason: {
                  type: "string",
                  description: "この値に変更する理由（日本語）",
                },
              },
              required: ["key", "value", "reason"],
            },
          },
        },
        required: ["changes"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "analyze_results",
      description: "現在のシミュレーション結果を分析する。ユーザーが「今の結果どう？」「分析して」と言った場合に使用する。",
      parameters: {
        type: "object",
        properties: {
          focus: {
            type: "string",
            description: "分析の焦点",
            enum: ["price", "burn", "liquidity", "freshcut", "overall"],
          },
        },
        required: ["focus"],
      },
    },
  },
];

// ===== Router =====
export const aiRouter = router({
  chat: publicProcedure
    .input(
      z.object({
        messages: z.array(
          z.object({
            role: z.enum(["system", "user", "assistant"]),
            content: z.string(),
          })
        ),
        currentParams: z.record(z.string(), z.number()).optional(),
        currentResults: z
          .object({
            lastMonth: z.record(z.string(), z.unknown()).optional(),
            totalMonths: z.number().optional(),
          })
          .optional(),
      })
    )
    .mutation(async ({ input }) => {
      // Build context-aware messages
      const contextMessages: Message[] = [
        { role: "system", content: SYSTEM_PROMPT },
      ];

      // Add current state as context if available
      if (input.currentParams || input.currentResults) {
        let contextStr = "\n\n## 現在のシミュレーション状態\n";
        if (input.currentParams) {
          contextStr += "### パラメータ設定\n```json\n" + JSON.stringify(input.currentParams, null, 2) + "\n```\n";
        }
        if (input.currentResults?.lastMonth) {
          contextStr += "### 最終月の結果\n```json\n" + JSON.stringify(input.currentResults.lastMonth, null, 2) + "\n```\n";
        }
        contextMessages[0] = {
          role: "system",
          content: SYSTEM_PROMPT + contextStr,
        };
      }

      // Add conversation history
      for (const msg of input.messages) {
        contextMessages.push({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        });
      }

      try {
        const result = await invokeLLM({
          messages: contextMessages,
          tools: TOOLS,
          toolChoice: "auto",
        });

        const choice = result.choices[0];
        if (!choice) {
          return {
            content: "申し訳ありません。応答を生成できませんでした。もう一度お試しください。",
            parameterChanges: null,
            analysisRequest: null,
          };
        }

        // Handle tool calls
        if (choice.message.tool_calls && choice.message.tool_calls.length > 0) {
          const toolCall = choice.message.tool_calls[0];
          const args = JSON.parse(toolCall.function.arguments);

          if (toolCall.function.name === "update_parameters") {
            const changes = args.changes as Array<{
              key: string;
              value: number;
              reason: string;
            }>;
            
            let explanation = "以下のパラメータを変更しました:\n\n";
            for (const change of changes) {
              explanation += `- **${change.key}** → ${change.value} — ${change.reason}\n`;
            }
            explanation += "\nスライダーが自動的に更新されます。グラフの変化を確認してください。";

            return {
              content: explanation,
              parameterChanges: changes,
              analysisRequest: null,
            };
          }

          if (toolCall.function.name === "analyze_results") {
            const analysisPrompt = `ユーザーが${args.focus === "overall" ? "全体的な" : args.focus === "price" ? "価格に関する" : args.focus === "burn" ? "バーンに関する" : args.focus === "liquidity" ? "流動性に関する" : "フレッシュカットに関する"}分析を求めています。現在のシミュレーション結果に基づいて、具体的な数値を交えて分析してください。フレッシュカットの推奨タイミングがあれば言及してください。`;

            const analysisMessages: Message[] = [
              ...contextMessages,
              { role: "user", content: analysisPrompt },
            ];

            const analysisResult = await invokeLLM({
              messages: analysisMessages,
            });

            const analysisContent =
              analysisResult.choices[0]?.message?.content;
            return {
              content:
                typeof analysisContent === "string"
                  ? analysisContent
                  : "分析結果を生成できませんでした。",
              parameterChanges: null,
              analysisRequest: args.focus,
            };
          }
        }

        // Regular text response
        const content = choice.message.content;
        return {
          content: typeof content === "string" ? content : "応答を処理できませんでした。",
          parameterChanges: null,
          analysisRequest: null,
        };
      } catch (error) {
        console.error("[AI Chat] Error:", error);
        return {
          content: "申し訳ありません。AIアシスタントでエラーが発生しました。しばらくしてからもう一度お試しください。",
          parameterChanges: null,
          analysisRequest: null,
        };
      }
    }),
});
