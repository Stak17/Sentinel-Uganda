import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, AlertCircle, Loader } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const PRESET_PROMPTS = [
  {
    label: "Analyze Financial Leakages",
    prompt: "I suspect we are losing money. Can you analyze duplicate payments or ghost workers on our payroll?"
  },
  {
    label: "Fleet Over-Consumption",
    prompt: "Why is Fuso Dump truck UBE 550M consuming 41% more fuel on the Mbarara coordinate route? Is it siphoning?"
  },
  {
    label: "Asset Downtime Threat",
    prompt: "Which generator or refrigeration components are predicted to collapse this week and what is the cost of failure?"
  },
  {
    label: "Review HR Turnover Warnings",
    prompt: "Can you analyze staff resignation danger stats? Who is at risk and how can we support them to stay?"
  }
];

export default function AIChatView() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello Director. I am your Sentinel AI Executive Advisor. I have fully crawled Simba Wholesale ERP registers, generator sensors, and vehicle telematics trackers. Ask me any strategic query—like analyzing our Gulu cold room threat, employee turnover risk factors, or Kampala duplicate invoice leaking."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: Message = { role: "user", content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setErrorMsg(null);

    try {
      // Map history to structured API format
      const historyToSend = [...messages, userMessage].map(msg => ({
        role: msg.role === "assistant" ? "model" : "user",
        content: msg.content
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historyToSend })
      });

      if (!response.ok) {
        throw new Error("Local advisor is currently tuning inputs. Check your GEMINI_API_KEY.");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.details || data.error);
      }

      setMessages(prev => [...prev, {
        role: "assistant",
        content: data.reply || "Advisor could not formulate structured metrics output."
      }]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to connect to the advisor node.");
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "⚠️ [System Notice] I couldn't reach the Gemini AI model. Please verify that your `GEMINI_API_KEY` is configured in Settings > Secrets. In the meantime, I can advise you that our double payment leak in Kampala on Mukono Spares requires direct CFO clearance, and the Fuso truck UBE 550M fuel deviation represents a 35% financial leakage."
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl flex flex-col h-[650px] overflow-hidden" id="ai-chat-root">
      {/* Advisor Header */}
      <div className="bg-neutral-950 p-4 border-b border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm flex items-center gap-1.5">
              Sentinel Intelligence Advisor
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-mono font-medium">
                Active Gemini 3.5
              </span>
            </h4>
            <p className="text-[11px] text-neutral-400">Integrated with Kampala, Mbarara, Gulu & Jinja telemetry logs</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-neutral-400">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Cognitive Mode</span>
        </div>
      </div>

      {/* Message Output Board */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-900/50">
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            id={`chat-msg-${i}`}
          >
            <div className={`p-2 rounded-lg shrink-0 h-9 w-9 flex items-center justify-center ${
              msg.role === "user" ? "bg-emerald-600 text-white" : "bg-neutral-800 text-neutral-300"
            }`}>
              {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`rounded-2xl p-4 text-xs leading-relaxed ${
              msg.role === "user" 
                ? "bg-emerald-950/40 text-emerald-100 rounded-tr-none border border-emerald-900/40" 
                : "bg-neutral-950 text-neutral-300 rounded-tl-none border border-neutral-800"
            }`}>
              {/* Parse carriage returns to linebreaks nicely for markdown-like formatting */}
              {msg.content.split("\n").map((line, idx) => (
                <p key={idx} className={idx > 0 ? "mt-1.5" : ""}>{line}</p>
              ))}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 mr-auto items-center text-xs text-neutral-400 animate-pulse bg-neutral-950/30 p-2 rounded-xl">
            <div className="h-9 w-9 bg-neutral-800 text-neutral-300 rounded-lg flex items-center justify-center">
              <Loader className="w-4 h-4 animate-spin text-emerald-400" />
            </div>
            <span>Analyzing organization registers & logistics graphs...</span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-rose-950/20 border border-rose-900/30 rounded-xl p-3 flex items-start gap-2.5 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Local Gemini API Communication Warning</p>
              <p className="mt-0.5 text-[11px] text-rose-400">{errorMsg}</p>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Preset Suggested Prompts Panel */}
      <div className="px-4 py-2 bg-neutral-950 border-t border-neutral-800/60 overflow-x-auto flex gap-2 scrollbar-none">
        {PRESET_PROMPTS.map((item, idx) => (
          <button
            key={idx}
            type="button"
            id={`preset-chat-${idx}`}
            onClick={() => handleSend(item.prompt)}
            disabled={loading}
            className="shrink-0 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800/80 hover:border-emerald-500/30 text-white font-medium text-[11px] py-1.5 px-3 rounded-full transition-all duration-200 cursor-pointer disabled:opacity-50"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Chat Keyboard Input */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="p-3 bg-neutral-950 border-t border-neutral-800 flex gap-2"
      >
        <input
          type="text"
          id="chat-input-box"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Kampala leakage, vehicle UBA 123X, or the Gulu cold room..."
          disabled={loading}
          className="flex-1 bg-neutral-900 hover:bg-neutral-800/60 focus:bg-neutral-900 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none transition-all disabled:opacity-50"
        />
        <button
          type="submit"
          id="chat-send-btn"
          disabled={!input.trim() || loading}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 rounded-xl flex items-center justify-center cursor-pointer transition-all disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
