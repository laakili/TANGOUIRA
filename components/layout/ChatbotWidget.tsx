"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { X, Send, Bot, Sparkles, MapPin, Calendar, Hotel } from "lucide-react";

const quickActions = [
  { icon: MapPin, label: "Explorer les destinations", value: "Montre-moi les destinations les plus populaires au Maroc" },
  { icon: Calendar, label: "Planifier mon itinéraire", value: "Je veux planifier un itinéraire de 5 jours au Maroc" },
  { icon: Hotel, label: "Trouver un hébergement", value: "Quels sont les meilleurs riads au Maroc ?" },
  { icon: Sparkles, label: "Découvrir l'artisanat", value: "Quels sont les produits artisanaux à rapporter du Maroc ?" },
];

const WELCOME = "Merhba ! 🌟 Je suis l'assistant TANGOUIRA. Je connais tout le catalogue : destinations, riads, activités, restaurants, artisanat et packs Coupe du Monde 2030. Je peux aussi retrouver une réservation à partir de sa référence. Comment puis-je vous aider ?";

interface Message {
  id: number;
  role: "bot" | "user";
  content: string;
  time: string;
  links?: { label: string; href: string }[];
}

function getTime() {
  return new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "bot",
      content: WELCOME,
      time: getTime(),
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  function sendMessage(text?: string) {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");

    const userMsg: Message = { id: Date.now(), role: "user", content: msg, time: getTime() };
    setMessages((prev) => [...prev, userMsg]);
    setTyping(true);

    const history = [...messages, userMsg].filter((m) => m.id !== 1).map((m) => ({ role: m.role === "bot" ? "assistant" : "user", content: m.content }));
    fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history }) })
      .then((r) => r.json())
      .then((d: { reply?: string; links?: { label: string; href: string }[]; error?: string }) => {
        setMessages((prev) => [...prev, { id: Date.now() + 1, role: "bot", content: d.reply ?? d.error ?? "Désolé, je n'ai pas compris.", links: d.links, time: getTime() }]);
      })
      .catch(() => setMessages((prev) => [...prev, { id: Date.now() + 1, role: "bot", content: "Connexion impossible pour le moment, réessayez dans un instant.", time: getTime() }]))
      .finally(() => setTyping(false));
  }

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("chat") === "1") setOpen(true);
  }, []);

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)", color: "#1C0505", boxShadow: "0 8px 24px rgba(201,162,39,.4)" }}
          aria-label="Ouvrir l'assistant TANGOUIRA"
        >
          <Bot size={24} />
        </button>
      )}

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] max-h-[520px] flex flex-col rounded-2xl shadow-moroccan-lg overflow-hidden animate-slide-up">
          {/* Header */}
          <div
            className="flex items-center justify-between p-4"
            style={{ background: "#1C0505", borderBottom: "1px solid rgba(201,162,39,.25)" }}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(201,162,39,.2)", border: "1px solid rgba(201,162,39,.4)" }}>
                <Bot size={18} style={{ color: "#C9A227" }} />
              </div>
              <div>
                <div className="font-semibold text-sm" style={{ color: "#C9A227" }}>TANGOUIRA Assistant</div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-[11px]" style={{ color: "rgba(245,230,200,.55)" }}>En ligne • Répond en FR, EN, AR, ES</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-72" style={{ background: "#F0E8DC" }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                {msg.role === "bot" && (
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: "#1C0505", border: "1px solid rgba(201,162,39,.3)" }}
                  >
                    <Bot size={13} style={{ color: "#C9A227" }} />
                  </div>
                )}
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "bot" ? "rounded-tl-sm" : "rounded-tr-sm"
                  }`}
                  style={msg.role === "user"
                    ? { background: "linear-gradient(135deg, #1C0505, #3A0A0A)", color: "#C9A227", border: "1px solid rgba(201,162,39,.3)" }
                    : { background: "white", color: "#1C0505", boxShadow: "0 1px 4px rgba(28,5,5,.08)" }
                  }
                >
                  {msg.content.split("\n").map((line, i) => (
                    <span key={i}>
                      {line.split(/(\*\*[^*]+\*\*)/g).map((seg, k) => seg.startsWith("**") ? <strong key={k}>{seg.slice(2, -2)}</strong> : seg)}
                      {i < msg.content.split("\n").length - 1 && <br />}
                    </span>
                  ))}
                  {msg.links && msg.links.length > 0 && (
                    <div className="mt-2 flex flex-col gap-1">
                      {msg.links.map((l) => (
                        <Link key={l.href + l.label} href={l.href} onClick={() => setOpen(false)} className="text-xs font-semibold underline underline-offset-2" style={{ color: "#9B2419" }}>
                          → {l.label}
                        </Link>
                      ))}
                    </div>
                  )}
                  <div className="text-[10px] mt-1" style={{ color: msg.role === "bot" ? "rgba(28,5,5,.4)" : "rgba(201,162,39,.5)" }}>
                    {msg.time}
                  </div>
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex gap-2">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: "#1C0505", border: "1px solid rgba(201,162,39,.3)" }}
                >
                  <Bot size={13} style={{ color: "#C9A227" }} />
                </div>
                <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm" style={{ boxShadow: "0 1px 4px rgba(28,5,5,.08)" }}>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full animate-bounce"
                        style={{ background: "rgba(201,162,39,.5)", animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick actions */}
          <div className="bg-white px-3 pt-3 pb-1 grid grid-cols-2 gap-1.5">
            {quickActions.map(({ icon: Icon, label, value }) => (
              <button
                key={label}
                onClick={() => sendMessage(value)}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-medium transition-all text-left"
                style={{ background: "#F0E8DC", color: "#4A3525" }}
              >
                <Icon size={12} className="flex-shrink-0" style={{ color: "#C9A227" }} />
                {label}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 flex items-center gap-2" style={{ background: "white", borderTop: "1px solid #E2D4C4" }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Tapez votre message..."
              className="flex-1 px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all"
              style={{ background: "#F0E8DC", color: "#1C0505" }}
            />
            <button
              onClick={() => sendMessage()}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all hover:opacity-85"
              style={{ background: "linear-gradient(135deg, #1C0505, #3A0A0A)" }}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
