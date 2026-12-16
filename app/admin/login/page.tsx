"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { login, fetchSession } from "@/lib/adminAuth";
import { Eye, EyeOff, Lock, Mail, AlertCircle, Shield } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd]   = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  // Already authenticated → redirect immediately
  const nextUrl = () => {
    const n = new URLSearchParams(window.location.search).get("next");
    return n && n.startsWith("/admin") && n !== "/admin/login" ? n : "/admin";
  };

  useEffect(() => {
    fetchSession().then((u) => { if (u) router.replace(nextUrl()); });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      router.replace(nextUrl());
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center overflow-hidden"
      style={{ background: "linear-gradient(135deg, #1C0505 0%, #2A0808 40%, #120303 100%)" }}
    >
      {/* Background zellige pattern */}
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }} />

      {/* Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl opacity-20"
        style={{ background: "radial-gradient(circle, #C9A227 0%, transparent 70%)" }} />

      {/* Card */}
      <div
        className="relative w-full max-w-md mx-4 rounded-3xl overflow-hidden"
        style={{
          background: "rgba(253,250,244,0.97)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)",
        }}
      >
        {/* Top gold bar */}
        <div className="h-1 w-full" style={{ background: "linear-gradient(90deg, #9B2419, #C9A227, #9B2419)" }} />

        <div className="p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-lg"
              style={{ background: "linear-gradient(135deg, #1C0505, #2A0808)" }}
            >
              <svg width="24" height="24" viewBox="0 0 16 16" fill="none">
                <path d="M8 1l1.8 4.6L15 5l-3.8 3.4 1.3 5-4.5-2.6L3.5 13.4l1.3-5L1 5l5.2.6L8 1z" fill="#C9A227" />
              </svg>
            </div>
            <h1 className="text-2xl font-black text-encre" style={{ fontFamily: "var(--font-display)" }}>
              TANGOUIRA
            </h1>
            <p className="text-pierre text-sm mt-1">Espace Administration</p>
          </div>

          {/* Security badge */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl mb-6 text-xs font-medium"
            style={{ background: "#E6F3F0", color: "#1E6B5A", border: "1px solid #B8DDD5" }}>
            <Shield size={13} />
            Accès réservé aux administrateurs autorisés
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-brun-700 mb-1.5 uppercase tracking-wide">
                Adresse email
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-pierre" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="admin@tangouira.ma"
                  className="w-full pl-9 pr-4 py-3 rounded-xl text-sm text-brun-800 outline-none transition-all"
                  style={{
                    background: "#F2F0EC",
                    border: "1.5px solid #DDD0BC",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#C9A227")}
                  onBlur={(e) => (e.target.style.borderColor = "#DDD0BC")}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-brun-700 mb-1.5 uppercase tracking-wide">
                Mot de passe
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-pierre" />
                <input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••"
                  className="w-full pl-9 pr-11 py-3 rounded-xl text-sm text-brun-800 outline-none transition-all"
                  style={{
                    background: "#F2F0EC",
                    border: "1.5px solid #DDD0BC",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#C9A227")}
                  onBlur={(e) => (e.target.style.borderColor = "#DDD0BC")}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-pierre hover:text-brun-700 transition-colors"
                  tabIndex={-1}
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm"
                style={{ background: "#FEF1EF", color: "#9B2419", border: "1px solid #F8CCC8" }}>
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all mt-2 flex items-center justify-center gap-2 disabled:opacity-70"
              style={{ background: "linear-gradient(135deg, #9B2419, #C49A3C)" }}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connexion en cours…
                </>
              ) : (
                <>
                  <Lock size={14} />
                  Se connecter
                </>
              )}
            </button>
          </form>

          {/* Credentials hint (dev only) */}
          {(process.env.NEXT_PUBLIC_DEMO === "1") && <details className="mt-6">
            <summary className="text-xs text-pierre/60 cursor-pointer hover:text-pierre transition-colors text-center select-none">
              Comptes de démonstration
            </summary>
            <div className="mt-3 space-y-2 text-xs text-pierre/80 bg-pierre-100/50 rounded-xl p-3 font-mono">
              <p><span className="font-bold">Super Admin :</span> admin@tangouira.ma / Tangouira2030!</p>
              <p><span className="font-bold">Malika :</span> m.tamdy@tangouira.ma / Malika2030!</p>
              <p><span className="font-bold">Safae :</span> s.laakili@tangouira.ma / Safae2030!</p>
              <p><span className="font-bold">Modérateur :</span> moderation@tangouira.ma / Moderation2030!</p>
            </div>
          </details>}
        </div>
      </div>

      {/* Footer */}
      <p className="absolute bottom-4 text-white/25 text-xs">
        TANGOUIRA Admin v1.0 — Accès sécurisé
      </p>
    </div>
  );
}
