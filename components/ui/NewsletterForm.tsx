"use client";
import { useState } from "react";
import { Loader2, Send, Check } from "lucide-react";
import { api, toast } from "@/lib/client/api";

export default function NewsletterForm({ source = "site", dark = false, placeholder = "Votre adresse email" }: { source?: string; dark?: boolean; placeholder?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    try {
      const r = await api<{ already?: boolean }>("/api/newsletter", { body: { email, source } });
      toast.success(r.already ? "Vous êtes déjà inscrit·e — merci !" : "Inscription confirmée, bienvenue !");
      setState("done");
      setEmail("");
    } catch (err) { toast.error((err as Error).message); setState("idle"); }
  };

  return (
    <form onSubmit={submit} className="flex gap-2 w-full">
      <input
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={placeholder} aria-label="Adresse email"
        className="flex-1 min-w-0 px-4 py-2.5 rounded-xl text-sm outline-none"
        style={dark ? { background: "rgba(255,255,255,.08)", border: "1px solid rgba(201,162,39,.35)", color: "#F5E6C8" } : { background: "white", border: "1px solid #DDD0BC", color: "#2A1A10" }}
      />
      <button type="submit" disabled={state === "busy"} className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5 flex-shrink-0" style={{ background: "linear-gradient(135deg,#C9A227,#A07A18)", color: "#1C0505" }}>
        {state === "busy" ? <Loader2 size={14} className="animate-spin" /> : state === "done" ? <Check size={14} /> : <Send size={14} />}
        {state === "done" ? "Inscrit" : "S'inscrire"}
      </button>
    </form>
  );
}
