"use client";

import { useState } from "react";
import { useCityStore } from "../../lib/store";
import { Send, Bot, Loader2 } from "lucide-react";

export default function AIChat() {
  const { incidents, traffic } = useCityStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Привет! Я ИИ-помощник Алматы. Вижу ситуацию на карте. Чем помочь?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setInput("");
    setIsLoading(true);

    try {
      // ИСПОЛЬЗУЕМ 127.0.0.1 ДЛЯ СТАБИЛЬНОСТИ
      const res = await fetch("http://127.0.0.1:8000/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city_data: { incidents, traffic },
          message: userMsg,
        }),
      });

      if (!res.ok) {
        throw new Error(`Ошибка сервера: ${res.status}`);
      }

      const data = await res.json();

      // ИСПРАВЛЕНО: берем ответ из ключа .response (как в бэкенде)
      const aiResponseText =
        data.response || data.reply || "ИИ не смог сформулировать ответ.";

      setMessages((prev) => [...prev, { role: "ai", text: aiResponseText }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: `Ошибка связи: Проверьте бэкенд на порту 8000.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-xl flex items-center gap-2 transition-all active:scale-95"
        >
          <Bot size={24} />
          <span className="font-bold">ИИ Аналитик</span>
        </button>
      )}

      {isOpen && (
        <div className="bg-white w-[380px] h-[500px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="bg-blue-600 p-4 text-white flex justify-between items-center shadow-md">
            <div className="flex items-center gap-2">
              <Bot size={20} />
              <h3 className="font-bold text-sm">Диспетчер ИИ (Qwen)</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 font-bold text-xl leading-none"
            >
              &times;
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 flex flex-col gap-3 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`p-3 rounded-xl max-w-[85%] shadow-sm ${
                    m.role === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-white border border-slate-200 text-slate-800 rounded-bl-none"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="p-3 bg-white border border-slate-200 rounded-xl rounded-bl-none text-slate-400 flex items-center gap-2 shadow-sm">
                  <Loader2 size={16} className="animate-spin" /> Анализирую
                  данные...
                </div>
              </div>
            )}
          </div>

          <div className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Введите вопрос..."
              className="flex-1 bg-slate-100 rounded-lg px-4 py-2 outline-none text-sm focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <button
              onClick={sendMessage}
              disabled={isLoading}
              className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
