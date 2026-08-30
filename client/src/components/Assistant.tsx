import React, { useState, useRef, useEffect } from "react";
import { askAssistant, getChatHistory, clearChatHistory } from "../lib/api";
import { AssistantIcon } from "./Icons";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  link?: {
    url: string;
    platform: string;
  };
}

const DEFAULT_GREETING: ChatMessage = {
  role: "assistant",
  content: "Hi! Ask me anything about your bills, expenses, groceries, medicines, or trips.",
};

function parseInlineFormatting(text: string): React.ReactNode {
  if (!text) return text;

  const boldParts = text.split(/(\*\*.*?\*\*)/g);

  return boldParts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={i} className="font-bold text-[#14231F] dark:text-gray-100">
          {parseSingleStar(inner)}
        </strong>
      );
    }
    return parseSingleStar(part);
  });
}

function parseSingleStar(text: string): React.ReactNode {
  if (!text) return text;
  const parts = text.split(/(\*.*?\*)/g);
  return parts.map((part, j) => {
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 3 && !part.startsWith("**")) {
      return (
        <strong key={j} className="font-semibold text-[#14231F] dark:text-gray-200">
          {part.slice(1, -1)}
        </strong>
      );
    }
    return part;
  });
}

function renderFormattedContent(text: string): React.ReactNode {
  if (!text) return null;

  const lines = text.split("\n");
  const isTableLine = (l: string) => l.trim().startsWith("|") && l.trim().endsWith("|");
  const isSeparatorLine = (l: string) => /^\|?\s*:?-+:?\s*(\|?\s*:?-+:?\s*)*\|?$/.test(l.trim());
  const isDividerLine = (l: string) => /^---+$|^\*\*\*+$|^___+$/.test(l.trim());

  const blocks: React.ReactNode[] = [];
  let currentTableRows: string[] = [];

  const flushTable = () => {
    if (currentTableRows.length === 0) return;

    const validRows = currentTableRows.filter((r) => !isSeparatorLine(r));
    if (validRows.length > 0) {
      const parsedRows = validRows.map((row) =>
        row
          .split("|")
          .map((cell) => cell.trim())
          .filter((_, i, arr) => i > 0 && i < arr.length - 1)
      );

      const header = parsedRows[0];
      const body = parsedRows.slice(1);

      blocks.push(
        <div key={`table-${blocks.length}`} className="my-2.5 overflow-x-auto border border-gray-200/90 dark:border-gray-700 rounded-xl shadow-2xs bg-white dark:bg-gray-800">
          <table className="w-full text-left text-xs border-collapse min-w-[240px]">
            {header && (
              <thead className="bg-[#EBF4F2] dark:bg-[#1F6F5C]/20 text-[#1F6F5C] dark:text-[#2D9179] font-semibold border-b border-gray-200 dark:border-gray-700">
                <tr>
                  {header.map((h, i) => (
                    <th key={i} className="px-3 py-2 border-r border-gray-200/70 dark:border-gray-700 last:border-r-0 font-bold">
                      {parseInlineFormatting(h)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {body.map((row, rIdx) => (
                <tr key={rIdx} className="border-b border-gray-100 dark:border-gray-700 last:border-b-0 hover:bg-gray-50/50 dark:hover:bg-gray-700/50">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 border-r border-gray-100 dark:border-gray-700 last:border-r-0 text-[#14231F] dark:text-gray-200">
                      {parseInlineFormatting(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    currentTableRows = [];
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (isTableLine(trimmed)) {
      currentTableRows.push(trimmed);
      return;
    }

    if (currentTableRows.length > 0) {
      flushTable();
    }

    if (!trimmed) return;

    // 1. Horizontal divider (--- or ***)
    if (isDividerLine(trimmed)) {
      blocks.push(<hr key={`hr-${index}`} className="my-2 border-gray-200/80 dark:border-gray-700" />);
      return;
    }

    // 2. Markdown headers (### Header)
    if (trimmed.startsWith("#")) {
      const cleanHeader = trimmed.replace(/^#+\s*/, "");
      blocks.push(
        <div key={`h-${index}`} className="font-bold font-display text-[#14231F] dark:text-gray-100 text-sm mt-3 mb-1.5 border-b border-gray-100 dark:border-gray-700 pb-1">
          {parseInlineFormatting(cleanHeader)}
        </div>
      );
      return;
    }

    // 3. Bullet list item (- Item or * Item or • Item)
    if (/^[-*•]\s+/.test(trimmed)) {
      const cleanBullet = trimmed.replace(/^[-*•]\s+/, "");
      blocks.push(
        <div key={`bullet-${index}`} className="flex items-start gap-2 my-1 pl-1">
          <span className="text-[#1F6F5C] dark:text-[#2D9179] font-bold text-xs mt-0.5">•</span>
          <span className="flex-1 leading-snug">{parseInlineFormatting(cleanBullet)}</span>
        </div>
      );
      return;
    }

    // 4. Numbered list item (1. Item)
    const numMatch = trimmed.match(/^(\d+\.)\s+(.*)/);
    if (numMatch) {
      const num = numMatch[1];
      const content = numMatch[2];
      blocks.push(
        <div key={`num-${index}`} className="flex items-start gap-2 my-1 pl-1">
          <span className="font-bold text-[#1F6F5C] dark:text-[#2D9179] text-xs mt-0.5 min-w-[18px]">{num}</span>
          <span className="flex-1 leading-snug">{parseInlineFormatting(content)}</span>
        </div>
      );
      return;
    }

    // Default paragraph line
    blocks.push(
      <div key={`line-${index}`} className="mb-1.5 last:mb-0 leading-relaxed">
        {parseInlineFormatting(trimmed)}
      </div>
    );
  });

  if (currentTableRows.length > 0) {
    flushTable();
  }

  return <>{blocks}</>;
}

function Assistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([DEFAULT_GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const token = localStorage.getItem("token") || "";

  useEffect(() => {
    async function loadHistory() {
      if (!token) return;
      try {
        const history = await getChatHistory(token);
        if (history && history.length > 0) {
          setMessages(history.map((m: any) => ({ role: m.role, content: m.content })));
        } else {
          setMessages([DEFAULT_GREETING]);
        }
      } catch (err: any) {
        console.error("Failed to load chat history:", err);
      }
    }
    loadHistory();
  }, [token]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const data = await askAssistant(token, userMessage);
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply, link: data.link }]);
      window.dispatchEvent(new CustomEvent("lifeos:data-updated"));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!token) return;
    try {
      await clearChatHistory(token);
      setMessages([DEFAULT_GREETING]);
      setError("");
    } catch (err: any) {
      setError(err.message || "Failed to clear chat history");
    }
  };

  const suggestions = [
    "What bills are due this week?",
    "How much did I spend on food?",
    "What's on my grocery list?",
    "Any medicines pending today?",
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-2xs">
            <AssistantIcon className="w-4 h-4" />
          </div>
          <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100">AI Assistant</h2>
        </div>
        <button
          onClick={handleClearHistory}
          type="button"
          className="text-xs text-gray-500 hover:text-red-600 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 hover:border-red-200 hover:bg-red-50 transition-all cursor-pointer font-medium"
          title="Clear conversation"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" />
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          </svg>
          Clear conversation
        </button>
      </div>

      {error && <p className="text-red-500 text-sm mb-3 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl border border-red-100 dark:border-red-900/50">{error}</p>}

      <div ref={chatContainerRef} className="border border-gray-200/80 dark:border-gray-700 rounded-2xl h-80 overflow-y-auto p-4 mb-4 bg-[#F5F7F6]/60 dark:bg-gray-900/50">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`mb-3 flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] px-4 py-2.5 text-sm ${
                m.role === "user"
                  ? "bg-[#1F6F5C] dark:bg-[#2D9179] text-white rounded-2xl rounded-tr-xs shadow-xs"
                  : "bg-white dark:bg-gray-700 border border-gray-200/80 dark:border-gray-600 text-[#14231F] dark:text-gray-100 rounded-2xl rounded-tl-xs shadow-2xs"
              }`}
            >
              {m.role === "user" ? m.content : renderFormattedContent(m.content)}
              {m.link && (
                <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-600">
                  <a
                    href={m.link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1F6F5C] dark:bg-[#2D9179] hover:bg-[#164F41] dark:hover:bg-[#1F6F5C] text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    <span>Open {m.link.platform}</span>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start mb-3">
            <div className="bg-white dark:bg-gray-700 border border-gray-200/80 dark:border-gray-600 text-[#6B7A76] dark:text-gray-300 text-xs px-3 py-2 rounded-2xl rounded-tl-xs animate-pulse">
              Thinking...
            </div>
          </div>
        )}
      </div>

      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => setInput(s)}
              className="text-xs bg-white dark:bg-gray-700 hover:bg-[#FEF7ED] dark:hover:bg-gray-600 border border-gray-200/80 dark:border-gray-600 hover:border-[#F4A340]/40 dark:hover:border-gray-500 px-3.5 py-1.5 rounded-full text-[#6B7A76] dark:text-gray-300 hover:text-[#D98C2B] dark:hover:text-gray-200 font-medium transition-all cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          placeholder="Ask about your bills, expenses, groceries..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent flex-1"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[#1F6F5C] hover:bg-[#164F41] text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all shadow-xs cursor-pointer disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default Assistant;