import { useState, useRef, useEffect } from "react";
import { findBestAnswer } from "../utils/chatbotKnowledge";

const QUICK_QUESTIONS_ID = [
  "Aturan SKD 110 soal",
  "Berapa Passing Grade?",
  "Kenapa tombol Back dikunci?",
  "Cara ganti tema & bahasa",
];

const QUICK_QUESTIONS_EN = [
  "110-question SKD rules",
  "What is the Passing Grade?",
  "Why is the Back button locked?",
  "How to change theme & language",
];

export default function HelpChatbotModal({ isOpen, onClose, lang = "id" }) {
  const isEn = lang === "en";
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: isEn
        ? "Hello! How can I help you? Pick a quick question below or type your question."
        : "Halo! Ada yang bisa saya bantu? Pilih pertanyaan cepat di bawah atau ketik langsung.",
    },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const quickQuestions = isEn ? QUICK_QUESTIONS_EN : QUICK_QUESTIONS_ID;

  const sendMessage = (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean) return;

    const reply = findBestAnswer(clean);
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: clean },
      { sender: "bot", text: reply },
    ]);
    setInput("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-[85vh] max-h-[620px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-emerald-600 text-white flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base">
              {isEn ? "Help & Assistant" : "Asisten & Bantuan"}
            </h2>
            <p className="text-xs text-emerald-100">Chatbot OtakinCPNS</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-semibold px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            {isEn ? "Close" : "Tutup"}
          </button>
        </div>

        {/* Area Chat */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-950">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  m.sender === "user"
                    ? "bg-emerald-600 text-white rounded-br-sm"
                    : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Tombol Pertanyaan Cepat */}
        <div className="px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-1.5 overflow-x-auto">
          {quickQuestions.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="shrink-0 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Chat */}
        <form
          onSubmit={handleSubmit}
          className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isEn ? "Type your question..." : "Ketik pertanyaan kamu..."}
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
          >
            {isEn ? "Send" : "Kirim"}
          </button>
        </form>

        {/* Layanan Aduan ke Admin */}
        <div className="px-4 py-3 bg-slate-100 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 text-center">
            {isEn
              ? "Need further help? Contact Admin directly:"
              : "Punya keluhan atau kendala? Hubungi Admin langsung:"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <a
              href="https://wa.me/628971419924?text=Halo%20Admin%20OtakinCPNS,%20saya%20ingin%20melaporkan%20kendala:"
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-semibold text-center transition"
            >
              WhatsApp Admin
            </a>
            <a
              href="mailto:blagon943@gmail.com?subject=Aduan%20Pengguna%20OtakinCPNS"
              className="py-2 px-3 rounded-xl bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold text-center transition"
            >
              Email Admin
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
