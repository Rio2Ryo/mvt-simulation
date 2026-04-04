/**
 * AI Assistant Widget — MVT Simulator
 * 
 * Floating button + slide-in chat panel
 * Features:
 *  - Natural language parameter adjustment via function calling
 *  - Graph explanation and simulation analysis
 *  - Suggested prompts for quick start
 *  - Auto-applies parameter changes from AI responses
 */
import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  MessageCircle, X, Send, Loader2, Sparkles, User,
  ChevronDown, Sliders, BarChart3, HelpCircle, RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { trpc } from "@/lib/trpc";
import { useSimulation } from "@/contexts/SimulationContext";
import { Streamdown } from "streamdown";
import type { SimulationParams } from "@/lib/simulation";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  parameterChanges?: Array<{ key: string; value: number; reason: string }> | null;
  isError?: boolean;
};

const SUGGESTED_PROMPTS = [
  { icon: <HelpCircle className="w-3.5 h-3.5" />, text: "このシミュレーターは何をするもの？", category: "解説" },
  { icon: <BarChart3 className="w-3.5 h-3.5" />, text: "総合ビューのグラフの見方を教えて", category: "解説" },
  { icon: <Sliders className="w-3.5 h-3.5" />, text: "SEF建設を月に10台に増やしたらどうなる？", category: "調整" },
  { icon: <Sliders className="w-3.5 h-3.5" />, text: "売上を倍にしたら価格はどう変わる？", category: "調整" },
  { icon: <BarChart3 className="w-3.5 h-3.5" />, text: "フレッシュカットはいつすべき？", category: "分析" },
  { icon: <HelpCircle className="w-3.5 h-3.5" />, text: "カーボンクレジット0.6とプロテイン0.4の意味は？", category: "解説" },
];

export default function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { params, updateParam, results } = useSimulation();

  const chatMutation = trpc.ai.chat.useMutation();

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    const viewport = scrollRef.current?.querySelector(
      "[data-radix-scroll-area-viewport]"
    ) as HTMLDivElement;
    if (viewport) {
      requestAnimationFrame(() => {
        viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
      });
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, isLoading, scrollToBottom]);

  // Send message
  const handleSend = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      const userMessage: ChatMessage = { role: "user", content: content.trim() };
      const newMessages = [...messages, userMessage];
      setMessages(newMessages);
      setInput("");
      setIsLoading(true);

      // Get last month results for context
      const lastMonth = results.length > 0 ? results[results.length - 1] : undefined;

      try {
        const response = await chatMutation.mutateAsync({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          currentParams: params as unknown as Record<string, number>,
          currentResults: lastMonth
            ? {
                lastMonth: lastMonth as unknown as Record<string, unknown>,
                totalMonths: results.length,
              }
            : undefined,
        });

        // Apply parameter changes if any
        if (response.parameterChanges && response.parameterChanges.length > 0) {
          for (const change of response.parameterChanges) {
            const key = change.key as keyof SimulationParams;
            if (key in params) {
              updateParam(key, change.value);
            }
          }
        }

        const assistantMessage: ChatMessage = {
          role: "assistant",
          content: response.content,
          parameterChanges: response.parameterChanges,
        };
        setMessages([...newMessages, assistantMessage]);
      } catch (error) {
        console.error("[AI Assistant] Error:", error);
        setMessages([
          ...newMessages,
          {
            role: "assistant",
            content: "申し訳ありません。エラーが発生しました。下の再試行ボタンを押すか、別の質問をお試しください。",
            isError: true,
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading, params, results, updateParam, chatMutation]
  );

  // Retry last message — safely removes only the trailing error + its user msg
  const handleRetry = useCallback(() => {
    if (isLoading || messages.length < 2) return;
    // Expect pattern: [...history, userMsg, errorMsg]
    const last = messages[messages.length - 1];
    const secondLast = messages[messages.length - 2];
    if (!last?.isError || secondLast?.role !== "user") return;
    const retryContent = secondLast.content;
    // Keep everything before the failed pair
    const history = messages.slice(0, -2);
    setMessages(history);
    // Use setTimeout to ensure state update before re-sending
    setTimeout(() => handleSend(retryContent), 0);
  }, [messages, isLoading, handleSend]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 flex items-center justify-center hover:scale-110 transition-transform"
          >
            <MessageCircle className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 flex items-center justify-center">
              <Sparkles className="w-2.5 h-2.5 text-amber-900" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-50 w-[420px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-6rem)] rounded-2xl border border-border/50 bg-background/95 backdrop-blur-xl shadow-2xl shadow-black/30 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50 bg-card/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground leading-none">
                    MVTアドバイザー
                  </h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    AI搭載シミュレーションアシスタント
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    onClick={clearChat}
                    className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    title="チャットをクリア"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-hidden" ref={scrollRef}>
              {messages.length === 0 ? (
                <div className="flex flex-col h-full p-4">
                  <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <Sparkles className="w-8 h-8 text-primary/40" />
                    </div>
                    <div className="text-center space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        MVTアドバイザーへようこそ
                      </p>
                      <p className="text-xs text-muted-foreground max-w-[280px]">
                        パラメータの調整、グラフの解説、シミュレーション結果の分析など、何でもお聞きください
                      </p>
                    </div>
                  </div>

                  {/* Suggested Prompts */}
                  <div className="space-y-1.5 pb-2">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold px-1">
                      おすすめの質問
                    </p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {SUGGESTED_PROMPTS.map((prompt, i) => (
                        <button
                          key={i}
                          onClick={() => handleSend(prompt.text)}
                          disabled={isLoading}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-border/50 bg-card/30 hover:bg-card/60 hover:border-primary/20 transition-all text-left group disabled:opacity-50"
                        >
                          <div className="text-muted-foreground group-hover:text-primary transition-colors shrink-0">
                            {prompt.icon}
                          </div>
                          <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                            {prompt.text}
                          </span>
                          <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                            {prompt.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <ScrollArea className="h-full">
                  <div className="flex flex-col gap-3 p-4">
                    {messages.map((msg, i) => (
                      <div
                        key={i}
                        className={cn(
                          "flex gap-2.5",
                          msg.role === "user" ? "justify-end" : "justify-start"
                        )}
                      >
                        {msg.role === "assistant" && (
                          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                            <Sparkles className="w-3.5 h-3.5 text-primary" />
                          </div>
                        )}
                        <div
                          className={cn(
                            "max-w-[85%] rounded-xl px-3.5 py-2.5",
                            msg.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-card border border-border/50"
                          )}
                        >
                          {msg.role === "assistant" ? (
                            <div className="prose prose-sm dark:prose-invert max-w-none text-xs leading-relaxed [&_p]:my-1 [&_ul]:my-1 [&_li]:my-0.5 [&_strong]:text-primary [&_h1]:text-sm [&_h2]:text-xs [&_h3]:text-xs">
                              <Streamdown>{msg.content}</Streamdown>
                            </div>
                          ) : (
                            <p className="text-xs whitespace-pre-wrap leading-relaxed">
                              {msg.content}
                            </p>
                          )}

                          {/* Error Retry Button */}
                          {msg.isError && (
                            <div className="mt-2 pt-2 border-t border-red-500/20">
                              <button
                                onClick={handleRetry}
                                disabled={isLoading}
                                className="flex items-center gap-1.5 text-[10px] text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span className="font-semibold">再試行</span>
                              </button>
                            </div>
                          )}

                          {/* Parameter Change Indicator */}
                          {msg.parameterChanges && msg.parameterChanges.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-border/30">
                              <div className="flex items-center gap-1 text-[10px] text-primary mb-1">
                                <Sliders className="w-3 h-3" />
                                <span className="font-semibold">パラメータ変更適用済み</span>
                              </div>
                              {msg.parameterChanges.map((change, j) => (
                                <div key={j} className="text-[10px] text-muted-foreground font-mono">
                                  {change.key}: {change.value}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        {msg.role === "user" && (
                          <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                            <User className="w-3.5 h-3.5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Loading */}
                    {isLoading && (
                      <div className="flex gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Sparkles className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <div className="rounded-xl bg-card border border-border/50 px-3.5 py-2.5">
                          <div className="flex items-center gap-2">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                            <span className="text-xs text-muted-foreground">考え中...</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-border/50 bg-card/30 p-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(input);
                }}
                className="flex gap-2 items-end"
              >
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="パラメータの調整やグラフの解説を聞いてみましょう..."
                  className="flex-1 min-h-[38px] max-h-24 resize-none text-xs bg-background/50 border-border/50 focus:border-primary/30"
                  rows={1}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim() || isLoading}
                  className="shrink-0 h-[38px] w-[38px]"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </form>
              <p className="text-[9px] text-muted-foreground/50 mt-1.5 text-center">
                AIの回答は参考情報です。実際のトークン価格を保証するものではありません。
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
