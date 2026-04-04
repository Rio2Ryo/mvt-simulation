/**
 * LLM invocation — Anthropic Claude API
 * Provides an OpenAI-compatible interface for the AI router.
 */

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY ?? "";
const MODEL = "claude-haiku-4-5-20251001";

// ===== Types (OpenAI-compatible interface kept as-is) =====

export type Role = "system" | "user" | "assistant" | "tool" | "function";

export type TextContent = { type: "text"; text: string };
export type ImageContent = { type: "image_url"; image_url: { url: string; detail?: "auto" | "low" | "high" } };
export type FileContent = { type: "file_url"; file_url: { url: string; mime_type?: string } };
export type MessageContent = string | TextContent | ImageContent | FileContent;

export type Message = {
  role: Role;
  content: MessageContent | MessageContent[];
  name?: string;
  tool_call_id?: string;
};

export type Tool = {
  type: "function";
  function: {
    name: string;
    description?: string;
    parameters?: Record<string, unknown>;
  };
};

export type ToolChoicePrimitive = "none" | "auto" | "required";
export type ToolChoiceByName = { name: string };
export type ToolChoiceExplicit = { type: "function"; function: { name: string } };
export type ToolChoice = ToolChoicePrimitive | ToolChoiceByName | ToolChoiceExplicit;

export type ToolCall = {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
};

export type InvokeParams = {
  messages: Message[];
  tools?: Tool[];
  toolChoice?: ToolChoice;
  tool_choice?: ToolChoice;
  maxTokens?: number;
  max_tokens?: number;
  outputSchema?: unknown;
  output_schema?: unknown;
  responseFormat?: unknown;
  response_format?: unknown;
};

export type InvokeResult = {
  id: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: Role;
      content: string | null;
      tool_calls?: ToolCall[];
    };
    finish_reason: string | null;
  }>;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
};

// ===== Helpers =====

function extractText(content: MessageContent | MessageContent[]): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((c) => (typeof c === "string" ? c : c.type === "text" ? c.text : ""))
      .join("");
  }
  if (content.type === "text") return content.text;
  return "";
}

// ===== Main invokeLLM =====

export async function invokeLLM(params: InvokeParams): Promise<InvokeResult> {
  if (!ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  const { messages, tools, maxTokens, max_tokens } = params;

  // Extract system message
  const systemMsg = messages.find((m) => m.role === "system");
  const systemText = systemMsg ? extractText(systemMsg.content) : undefined;

  // Build Anthropic messages (exclude system)
  const anthropicMessages = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: extractText(m.content),
    }));

  // Convert OpenAI tools → Anthropic tools
  const anthropicTools = tools?.map((t) => ({
    name: t.function.name,
    description: t.function.description ?? "",
    input_schema: (t.function.parameters ?? { type: "object", properties: {} }) as Record<string, unknown>,
  }));

  const body: Record<string, unknown> = {
    model: MODEL,
    max_tokens: maxTokens ?? max_tokens ?? 2048,
    messages: anthropicMessages,
  };

  if (systemText) body.system = systemText;
  if (anthropicTools && anthropicTools.length > 0) {
    body.tools = anthropicTools;
    body.tool_choice = { type: "auto" };
  }

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API error: ${response.status} ${response.statusText} – ${errorText}`);
  }

  const data = (await response.json()) as {
    id: string;
    content: Array<
      | { type: "text"; text: string }
      | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> }
    >;
    usage: { input_tokens: number; output_tokens: number };
  };

  // Convert Anthropic response → OpenAI-like InvokeResult
  const textBlocks = data.content.filter((c) => c.type === "text") as Array<{ type: "text"; text: string }>;
  const toolBlocks = data.content.filter((c) => c.type === "tool_use") as Array<{
    type: "tool_use";
    id: string;
    name: string;
    input: Record<string, unknown>;
  }>;

  const messageContent = textBlocks.map((b) => b.text).join("") || null;
  const toolCalls: ToolCall[] | undefined =
    toolBlocks.length > 0
      ? toolBlocks.map((b) => ({
          id: b.id,
          type: "function" as const,
          function: {
            name: b.name,
            arguments: JSON.stringify(b.input),
          },
        }))
      : undefined;

  return {
    id: data.id,
    created: Math.floor(Date.now() / 1000),
    model: MODEL,
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: messageContent,
          ...(toolCalls ? { tool_calls: toolCalls } : {}),
        },
        finish_reason: toolBlocks.length > 0 ? "tool_calls" : "stop",
      },
    ],
    usage: {
      prompt_tokens: data.usage.input_tokens,
      completion_tokens: data.usage.output_tokens,
      total_tokens: data.usage.input_tokens + data.usage.output_tokens,
    },
  };
}
