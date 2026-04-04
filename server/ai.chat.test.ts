import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the LLM module to avoid actual API calls
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockImplementation(async ({ messages, tools }) => {
    const lastUserMsg = messages
      .filter((m: any) => m.role === "user")
      .pop();
    const content = lastUserMsg?.content || "";

    // If user asks about parameters, simulate tool call
    if (typeof content === "string" && content.includes("SEF")) {
      return {
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: "",
              tool_calls: [
                {
                  id: "call-1",
                  type: "function",
                  function: {
                    name: "update_parameters",
                    arguments: JSON.stringify({
                      changes: [
                        {
                          key: "sefUnits",
                          value: 1000,
                          reason: "SEFを1000台に増設します",
                        },
                      ],
                    }),
                  },
                },
              ],
            },
            finish_reason: "tool_calls",
          },
        ],
      };
    }

    // Default: return text response
    return {
      id: "test-id",
      created: Date.now(),
      model: "test-model",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: "MVTシミュレーターについてお答えします。",
          },
          finish_reason: "stop",
        },
      ],
    };
  }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("ai.chat", () => {
  it("returns a text response for a general question", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.chat({
      messages: [{ role: "user", content: "MVTトークンについて教えて" }],
    });

    expect(result).toBeDefined();
    expect(result.content).toBeTruthy();
    expect(typeof result.content).toBe("string");
    expect(result.parameterChanges).toBeNull();
    expect(result.analysisRequest).toBeNull();
  });

  it("returns parameter changes when user requests SEF adjustment", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.chat({
      messages: [{ role: "user", content: "SEFを1000台に増やして" }],
      currentParams: {
        sefUnits: 100,
        sefGrowthPerMonth: 20,
      },
    });

    expect(result).toBeDefined();
    expect(result.parameterChanges).not.toBeNull();
    expect(result.parameterChanges).toHaveLength(1);
    expect(result.parameterChanges![0].key).toBe("sefUnits");
    expect(result.parameterChanges![0].value).toBe(1000);
  });

  it("accepts currentResults context", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.chat({
      messages: [{ role: "user", content: "現在の状態を教えて" }],
      currentResults: {
        lastMonth: { month: 120, theoreticalPrice: 0.1749 },
        totalMonths: 121,
      },
    });

    expect(result).toBeDefined();
    expect(result.content).toBeTruthy();
  });

  it("handles multi-turn conversation", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.chat({
      messages: [
        { role: "user", content: "こんにちは" },
        { role: "assistant", content: "こんにちは！MVTアドバイザーです。" },
        { role: "user", content: "バーンについて教えて" },
      ],
    });

    expect(result).toBeDefined();
    expect(result.content).toBeTruthy();
  });

  it("works without authentication (public procedure)", async () => {
    const ctx = createPublicContext();
    expect(ctx.user).toBeNull();

    const caller = appRouter.createCaller(ctx);

    // Should not throw unauthorized error
    const result = await caller.ai.chat({
      messages: [{ role: "user", content: "テスト" }],
    });

    expect(result).toBeDefined();
  });
});
