"use client";

import { useState, useEffect, useRef, FormEvent, ChangeEvent } from "react";

interface Message {
  text: string;
  sender: "user" | "bot";
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // ✅ Automatically scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const userMessage: Message = { text: prompt, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) throw new Error("Network error");

      const data = await response.json();
      const botMessage: Message = { text: data.text, sender: "bot" };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Fetch error:", error);
      setMessages((prev) => [
        ...prev,
        { text: "⚠️ Sorry, something went wrong. Please try again.", sender: "bot" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPrompt(e.target.value);
  };

  return (
    <div className="max-w-xl mx-auto p-5 flex flex-col h-screen">
      {/* Header */}
      <div className="flex items-center mb-4">
        <img src="clogo.png" width={50} height={50} alt="logo" className="rounded-md" />
        <h1 className="text-2xl font-bold ml-2 text-gray-800 dark:text-gray-100">
          ChatBot
        </h1>
      </div>

      {/* Chat Window */}
      <div className="flex-1 p-3 rounded-lg overflow-y-auto shadow-inner">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`my-2 flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <span
              className={`px-3 py-2 max-w-[80%] text-sm sm:text-base break-words ${
                msg.sender === "user"
                  ? "bg-[#E6E6FF] dark:bg-[#3f3f3f] rounded-tr-xl rounded-bl-xl rounded-tl-xl text-gray-900 dark:text-gray-100"
                  : "bg-[#ADD8E6] dark:bg-[#26a5d0] rounded-bl-xl rounded-br-xl rounded-tr-xl text-gray-900 dark:text-white"
              }`}
            >
              {msg.text}
            </span>
          </div>
        ))}

        {loading && (
          <div className="text-left text-gray-400 text-sm italic">Typing...</div>
        )}

        {/* Auto-scroll anchor */}
        <div ref={chatEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex mt-4">
        <input
          type="text"
          placeholder="Ask me anything..."
          value={prompt}
          onChange={handleChange}
          disabled={loading}
          className="flex-1 px-3 py-2 border-2 border-gray-400 dark:border-gray-600 rounded-md 
                     focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 
                     bg-white dark:bg-[#2b2b2b] text-gray-900 dark:text-gray-100 
                     placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading}
          className="ml-2 px-5 py-2 bg-[#26a5d0] text-white rounded-md 
                     hover:bg-[#1d8bb5] transition disabled:opacity-50"
        >
          {loading ? "..." : "Send"}
        </button>
      </form>
    </div>
  );
}
