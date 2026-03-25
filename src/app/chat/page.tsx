"use client";

import { useState, useRef, useEffect } from "react";
import { RequireAuth } from "@/components/auth/require-auth";

type Channel = {
  id: string;
  name: string;
  icon: string;
};

type OnlineUser = {
  id: string;
  username: string;
  status: "online" | "ingame";
};

type Message = {
  id: number;
  author: string;
  content: string;
  timestamp: Date;
  type: "normal" | "system" | "win" | "self";
};

const channels: Channel[] = [
  { id: "general", name: "Allgemein", icon: "💬" },
  { id: "games", name: "Spiele", icon: "🎮" },
  { id: "tournaments", name: "Turniere", icon: "🏆" },
  { id: "bets", name: "Wetten", icon: "💰" },
  { id: "deutsch", name: "Deutsch", icon: "🇩🇪" },
];

const onlineUsers: OnlineUser[] = [
  { id: "1", username: "AimBot_X", status: "online" },
  { id: "2", username: "SnakeGod", status: "ingame" },
  { id: "3", username: "ClickQueen", status: "online" },
  { id: "4", username: "TypeMaster99", status: "online" },
  { id: "5", username: "PuzzleWiz", status: "ingame" },
  { id: "6", username: "FlappyKing", status: "online" },
  { id: "7", username: "MathGenius", status: "online" },
];

const initialMessages: Message[] = [
  {
    id: 1,
    author: "AimBot_X",
    content: "gerade 38€ gewonnen bei Aim Arena 🎯",
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    type: "win",
  },
  {
    id: 2,
    author: "SnakeGod",
    content: "wer will 1 vs. 1 Snake? Einsatz 5€",
    timestamp: new Date(Date.now() - 1000 * 60 * 12),
    type: "normal",
  },
  {
    id: 3,
    author: "System",
    content: "TypeMaster99 hat ein Turnier gewonnen (+95€)",
    timestamp: new Date(Date.now() - 1000 * 60 * 10),
    type: "system",
  },
  {
    id: 4,
    author: "ClickQueen",
    content: "die neue Click Master Map ist 🔥",
    timestamp: new Date(Date.now() - 1000 * 60 * 8),
    type: "normal",
  },
  {
    id: 5,
    author: "PuzzleWiz",
    content: "suche Gegner für Puzzle Clash, 2€ Einsatz",
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    type: "normal",
  },
  {
    id: 6,
    author: "System",
    content: "AimBot_X hat ein Duell gegen xSniper_Pro gewonnen (+12€)",
    timestamp: new Date(Date.now() - 1000 * 60 * 3),
    type: "system",
  },
  {
    id: 7,
    author: "FlappyKing",
    content: "jemand lust auf Flappy Duel? bin grade hot 🔥",
    timestamp: new Date(Date.now() - 1000 * 60 * 2),
    type: "normal",
  },
  {
    id: 8,
    author: "TypeMaster99",
    content: "gg an alle aus dem Turnier!",
    timestamp: new Date(Date.now() - 1000 * 60 * 1),
    type: "normal",
  },
];

function formatTime(date: Date): string {
  return date.toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ChatPage() {
  const [activeChannel, setActiveChannel] = useState("general");
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    const container = messagesEndRef.current?.parentElement;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: messages.length + 1,
      author: "Du",
      content: inputValue.trim(),
      timestamp: new Date(),
      type: "self",
    };

    setMessages([...messages, newMessage]);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <RequireAuth>
    <div className="flex" style={{ height: "calc(100vh - 80px)", overflow: "hidden" }}>
      {/* Left Sidebar - Channels & Users */}
      <aside className="w-[280px] bg-[#091520] border-r border-[#1a2f4a] flex-shrink-0 flex flex-col">
        {/* Channels */}
        <div className="p-4">
          <h3 className="text-xs font-bold text-[#666] uppercase tracking-wider mb-3">
            Kanäle
          </h3>
          <div className="space-y-1">
            {channels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => setActiveChannel(channel.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors ${
                  activeChannel === channel.id
                    ? "bg-[rgba(0,200,255,0.15)] text-[#00c8ff]"
                    : "text-[#888] hover:text-white hover:bg-white/5"
                }`}
              >
                <span>{channel.icon}</span>
                <span className="font-medium">{channel.name}</span>
                {activeChannel === channel.id && (
                  <span className="ml-auto w-2 h-2 bg-[#00c8ff] rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Separator */}
        <div className="h-px bg-[#1a2f4a] mx-4" />

        {/* Online Users */}
        <div className="p-4 flex-1 overflow-y-auto">
          <h3 className="text-xs font-bold text-[#666] uppercase tracking-wider mb-3">
            Online — {onlineUsers.length + 47}
          </h3>
          <div className="space-y-1">
            {onlineUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded text-sm"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    user.status === "ingame" ? "bg-[#f59e0b]" : "bg-[#22c55e]"
                  }`}
                />
                <span className="text-[#ccc]">{user.username}</span>
                {user.status === "ingame" && (
                  <span className="text-[10px] text-[#f59e0b] ml-auto">
                    Im Spiel
                  </span>
                )}
              </div>
            ))}
            <div className="px-3 py-1.5 text-sm text-[#555]">
              + 47 weitere
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col bg-[#0e1e35]">
        {/* Chat Header */}
        <header className="h-14 px-6 flex items-center border-b border-[#1a2f4a]">
          <span className="text-lg mr-2">
            {channels.find((c) => c.id === activeChannel)?.icon}
          </span>
          <h2 className="font-bold text-white">
            {channels.find((c) => c.id === activeChannel)?.name}
          </h2>
          <span className="ml-3 text-sm text-[#666]">
            {messages.length} Nachrichten
          </span>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((message) => (
            <div key={message.id} className="group">
              <div
                className={`rounded-lg px-4 py-2.5 ${
                  message.type === "system"
                    ? "bg-transparent"
                    : message.type === "self"
                    ? "bg-[#00c8ff]/10 border border-[#00c8ff]/20"
                    : "bg-[#0b1828]"
                }`}
              >
                <div className="flex items-baseline gap-2">
                  {/* Author */}
                  <span
                    className={`font-bold text-sm ${
                      message.type === "system"
                        ? "text-[#666]"
                        : message.type === "self"
                        ? "text-[#00c8ff]"
                        : message.type === "win"
                        ? "text-[#22c55e]"
                        : "text-white"
                    }`}
                  >
                    {message.author}:
                  </span>

                  {/* Content */}
                  <span
                    className={`text-sm ${
                      message.type === "system"
                        ? "text-[#666] italic"
                        : message.type === "win"
                        ? "text-[#22c55e]"
                        : "text-[#ccc]"
                    }`}
                  >
                    {message.content}
                  </span>

                  {/* Timestamp */}
                  <span className="ml-auto text-[10px] text-[#444] opacity-0 group-hover:opacity-100 transition-opacity">
                    {formatTime(message.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-[#1a2f4a]">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Nachricht schreiben..."
              className="flex-1 bg-[#0b1828] border border-[#1a2f4a] rounded-lg px-4 py-3 text-white placeholder-[#555] focus:outline-none focus:border-[#00c8ff] transition-colors"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim()}
              className="px-6 py-3 bg-[#00c8ff] text-black font-bold rounded-lg hover:bg-[#33d4ff] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </button>
          </div>
          <p className="text-[10px] text-[#444] mt-2">
            Drücke Enter zum Senden • Bleib respektvoll
          </p>
        </div>
      </main>
    </div>
    </RequireAuth>
  );
}
