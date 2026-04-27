import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { MessageSquare, X, Send, Bot } from "lucide-react";

export default function AIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Здравствуйте! Я финансовый ИИ-ассистент Bars Bank. Чем могу помочь?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const username = localStorage.getItem("username");

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/chat/ask",
        { message: userMsg },
        { headers: { "x-username": username } },
      );
      setMessages((prev) => [...prev, { sender: "bot", text: res.data.reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Ошибка сервера чата. Пожалуйста, обратитесь к администратору.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        style={{ backgroundColor: "#0d9488", color: "white" }}
        className={`fixed bottom-6 right-6 p-4 rounded-full shadow-lg hover:scale-105 transition-all z-[9999] ${isOpen ? "hidden" : "block"}`}
      >
        <MessageSquare size={28} />
      </button>

      {isOpen && (
        <div
          style={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0" }}
          className="fixed bottom-6 right-6 w-80 sm:w-96 h-[500px] rounded-3xl shadow-2xl border flex flex-col z-[9999] overflow-hidden"
        >
          {/* ШАПКА */}
          <div
            style={{ backgroundColor: "#0f766e", color: "white" }}
            className="p-4 flex justify-between items-center shrink-0 shadow-md z-10"
          >
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
                className="w-10 h-10 rounded-full flex items-center justify-center"
              >
                <Bot color="white" size={22} />
              </div>
              <div>
                <h3
                  style={{ color: "white", margin: 0 }}
                  className="font-bold text-sm tracking-wide"
                >
                  Bars AI
                </h3>
                <p
                  style={{ color: "#ccfbf1", margin: 0 }}
                  className="text-[10px] font-medium"
                >
                  Финансовый помощник
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{ color: "#ccfbf1" }}
              className="hover:text-white p-1.5 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* ИСТОРИЯ */}
          <div
            style={{ backgroundColor: "#f8fafc" }}
            className="flex-1 p-4 overflow-y-auto space-y-4 text-sm"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  style={{
                    backgroundColor:
                      msg.sender === "user" ? "#0d9488" : "#ffffff",
                    color: msg.sender === "user" ? "#ffffff" : "#1e293b",
                    borderColor: "#e2e8f0",
                    borderWidth: msg.sender === "user" ? "0px" : "1px",
                  }}
                  className={`max-w-[85%] p-3.5 rounded-2xl shadow-sm ${
                    msg.sender === "user"
                      ? "rounded-br-none"
                      : "rounded-bl-none"
                  }`}
                >
                  <p className="whitespace-pre-wrap leading-relaxed m-0">
                    {msg.text}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div
                  style={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0" }}
                  className="border p-4 rounded-2xl rounded-bl-none flex gap-2 shadow-sm"
                >
                  <span
                    style={{ backgroundColor: "#2dd4bf" }}
                    className="w-2 h-2 rounded-full animate-bounce"
                  ></span>
                  <span
                    style={{ backgroundColor: "#2dd4bf" }}
                    className="w-2 h-2 rounded-full animate-bounce delay-100"
                  ></span>
                  <span
                    style={{ backgroundColor: "#2dd4bf" }}
                    className="w-2 h-2 rounded-full animate-bounce delay-200"
                  ></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* ВВОД */}
          <form
            onSubmit={sendMessage}
            style={{
              backgroundColor: "#ffffff",
              borderColor: "#e2e8f0",
              borderTopWidth: "1px",
            }}
            className="p-3 shrink-0"
          >
            <div
              style={{ backgroundColor: "#f1f5f9" }}
              className="flex items-center gap-2 p-1 pl-4 rounded-full"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Задать вопрос..."
                style={{ color: "#1e293b" }}
                className="flex-1 bg-transparent border-none outline-none text-sm"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                style={{
                  backgroundColor:
                    !input.trim() || isLoading ? "#cbd5e1" : "#0d9488",
                  color: "white",
                }}
                className="p-2.5 rounded-full transition-all"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
