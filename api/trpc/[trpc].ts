/**
 * Vercel serverless function for tRPC
 * Handles all /api/trpc/* requests
 */
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { initTRPC } from "@trpc/server";
import superjson from "superjson";
import { z } from "zod";
import { invokeLLM, type Message, type Tool } from "../../server/_core/llm";

// Minimal tRPC setup (no auth context needed)
const t = initTRPC.create({ transformer: superjson });
const router = t.router;
const publicProcedure = t.procedure;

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
- バーン連動解放制約: R ≤ k × B (k=0.3) → バーンの70%が永久消滅

## フレッシュカット
エンジンが最適タイミングを「推奨」として自動提示します。

## パラメータ一覧
- simulationMonths, initialSefUnits, monthlySefBuild, sefProductionKg
- monthlyRevenue, mvtPaymentRatio, revenueGrowthRate
- co2MarketPrice, co2AbsorptionRate, proteinContentPct, releaseKFactor

## あなたの役割
1. ユーザーの質問に日本語で丁寧に回答する
2. パラメータの変更を提案する場合は、必ずupdate_parametersツールを使う
3. グラフの見方や意味を分かりやすく説明する
4. シミュレーション結果の分析と戦略的なアドバイスを提供する

回答は簡潔かつ分かりやすく。`;

const TOOLS: Tool[] = [
  {
    type: "function",
    function: {
      name: "update_parameters",
      description: "シミュレーションのパラメータを変更する。",
      parameters: {
        type: "object",
        properties: {
          changes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                key: {
                  type: "string",
                  enum: [
                    "simulationMonths", "initialSefUnits", "monthlySefBuild", "sefProductionKg",
                    "monthlyRevenue", "mvtPaymentRatio", "revenueGrowthRate", "co2MarketPrice",
                    "co2AbsorptionRate", "proteinContentPct", "releaseKFactor",
                  ],
                },
                value: { type: "number" },
                reason: { type: "string" },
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
      description: "現在のシミュレーション結果を分析する。",
      parameters: {
        type: "object",
        properties: {
          focus: {
            type: "string",
            enum: ["price", "burn", "liquidity", "freshcut", "overall"],
          },
        },
        required: ["focus"],
      },
    },
  },
];

const appRouter = router({
  ai: router({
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
        const contextMessages: Message[] = [
          { role: "system", content: SYSTEM_PROMPT },
        ];

        if (input.currentParams || input.currentResults) {
          let contextStr = "\n\n## 現在のシミュレーション状態\n";
          if (input.currentParams) {
            contextStr += "### パラメータ\n```json\n" + JSON.stringify(input.currentParams, null, 2) + "\n```\n";
          }
          if (input.currentResults?.lastMonth) {
            contextStr += "### 最終月の結果\n```json\n" + JSON.stringify(input.currentResults.lastMonth, null, 2) + "\n```\n";
          }
          contextMessages[0] = { role: "system", content: SYSTEM_PROMPT + contextStr };
        }

        for (const msg of input.messages) {
          contextMessages.push({ role: msg.role as "user" | "assistant", content: msg.content });
        }

        try {
          const result = await invokeLLM({ messages: contextMessages, tools: TOOLS, toolChoice: "auto" });
          const choice = result.choices[0];

          if (!choice) {
            return { content: "申し訳ありません。応答を生成できませんでした。", parameterChanges: null, analysisRequest: null };
          }

          if (choice.message.tool_calls && choice.message.tool_calls.length > 0) {
            const toolCall = choice.message.tool_calls[0];
            const args = JSON.parse(toolCall.function.arguments);

            if (toolCall.function.name === "update_parameters") {
              const changes = args.changes as Array<{ key: string; value: number; reason: string }>;
              let explanation = "以下のパラメータを変更しました:\n\n";
              for (const change of changes) {
                explanation += `- **${change.key}** → ${change.value} — ${change.reason}\n`;
              }
              explanation += "\nスライダーが自動的に更新されます。";
              return { content: explanation, parameterChanges: changes, analysisRequest: null };
            }

            if (toolCall.function.name === "analyze_results") {
              const analysisResult = await invokeLLM({
                messages: [
                  ...contextMessages,
                  { role: "user", content: `${args.focus}に関する分析を具体的な数値を交えて提供してください。` },
                ],
              });
              const content = analysisResult.choices[0]?.message?.content;
              return {
                content: typeof content === "string" ? content : "分析結果を生成できませんでした。",
                parameterChanges: null,
                analysisRequest: args.focus,
              };
            }
          }

          const content = choice.message.content;
          return {
            content: typeof content === "string" ? content : "応答を処理できませんでした。",
            parameterChanges: null,
            analysisRequest: null,
          };
        } catch (error) {
          console.error("[AI Chat] Error:", error);
          return {
            content: "申し訳ありません。AIアシスタントでエラーが発生しました。",
            parameterChanges: null,
            analysisRequest: null,
          };
        }
      }),
  }),
});

export const config = { maxDuration: 60 };

export default function handler(req: Request) {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => ({}),
  });
}
