"use client";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Inbox, Loader2, TrendingUp, TrendingDown, Download } from "lucide-react";

export const card = "bg-white rounded-2xl border border-pierre-200/60";
export const cardShadow = { boxShadow: "0 2px 8px rgba(25,18,8,.06)" };
export const inputCls = "w-full px-3 py-2 rounded-xl text-sm text-brun-800 outline-none border border-pierre-200 bg-white focus:border-or transition-colors";

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>{title}</h1>
        {subtitle && <p className="text-pierre text-sm mt-0.5">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function StatGrid({ items }: { items: { label: string; value: ReactNode; color: string; change?: number }[] }) {
  return (
    <div className={`grid grid-cols-2 ${items.length >= 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"} gap-3`}>
      {items.map(({ label, value, color, change }) => (
        <div key={label} className="bg-white rounded-xl px-4 py-3 border border-pierre-200/60" style={{ boxShadow: "0 1px 4px rgba(25,18,8,.05)" }}>
          <div className="text-2xl font-black" style={{ color }}>{value}</div>
          <div className="flex items-center justify-between gap-2">
            <div className="text-pierre text-xs mt-0.5">{label}</div>
            {change !== undefined && change !== 0 && (
              <span className={`text-[10px] font-bold flex items-center gap-0.5 ${change > 0 ? "text-vert" : "text-rouge"}`}>
                {change > 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}{change > 0 ? "+" : ""}{change}%
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

const BADGE: Record<string, [string, string]> = {
  "publié": ["#E6F3F0", "#1E6B5A"], "actif": ["#E6F3F0", "#1E6B5A"], "confirmé": ["#E6F3F0", "#1E6B5A"], "livrée": ["#E6F3F0", "#1E6B5A"], "payé": ["#E6F3F0", "#1E6B5A"], "traité": ["#E6F3F0", "#1E6B5A"],
  "brouillon": ["#F4F4F2", "#6B5D50"], "terminé": ["#F4F4F2", "#6B5D50"], "inactif": ["#F4F4F2", "#6B5D50"], "lu": ["#F4F4F2", "#6B5D50"],
  "en attente": ["#FDF8EE", "#A07A22"], "en révision": ["#FDF8EE", "#A07A22"], "en préparation": ["#FDF8EE", "#A07A22"], "en négociation": ["#FDF8EE", "#A07A22"], "nouveau": ["#FDF8EE", "#A07A22"],
  "expédiée": ["#EFF6FF", "#2563EB"], "remboursé": ["#EFF6FF", "#2563EB"],
  "annulé": ["#FEF1EF", "#9B2419"], "annulée": ["#FEF1EF", "#9B2419"], "suspendu": ["#FEF1EF", "#9B2419"], "rejeté": ["#FEF1EF", "#9B2419"],
};

export function Badge({ value, children }: { value: string; children?: ReactNode }) {
  const [bg, color] = BADGE[value] ?? ["#F4F4F2", "#6B5D50"];
  return <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full capitalize whitespace-nowrap" style={{ background: bg, color }}>{children ?? value}</span>;
}

export function Button({ children, onClick, variant = "ghost", type = "button", disabled, loading, title, className = "" }: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "danger" | "outline"; type?: "button" | "submit";
  disabled?: boolean; loading?: boolean; title?: string; className?: string;
}) {
  const styles = {
    primary: "bg-rouge text-white hover:opacity-90",
    ghost: "text-pierre hover:text-encre hover:bg-pierre-100",
    danger: "bg-[#FEF1EF] text-rouge hover:bg-rouge hover:text-white",
    outline: "border border-pierre-200 text-brun-700 bg-white hover:bg-pierre-100",
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} title={title}
      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${styles} ${className}`}>
      {loading && <Loader2 size={13} className="animate-spin" />}
      {children}
    </button>
  );
}

export function ExportButton({ collection }: { collection: string }) {
  return (
    <a href={`/api/admin/export?collection=${collection}`} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-pierre-200 text-brun-700 bg-white hover:bg-pierre-100 transition-colors">
      <Download size={13} /> Exporter CSV
    </a>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[300] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-encre/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog" aria-modal="true" aria-label={title}
            initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className={`relative bg-white rounded-2xl shadow-2xl w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[90vh] flex flex-col`}
            style={{ fontFamily: "var(--font-body)" }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-pierre-100">
              <h2 className="font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>{title}</h2>
              <button onClick={onClose} className="p-1.5 rounded-lg text-pierre hover:bg-pierre-100" aria-label="Fermer"><X size={16} /></button>
            </div>
            <div className="px-6 py-5 overflow-y-auto">{children}</div>
            {footer && <div className="flex justify-end gap-2 px-6 py-4 border-t border-pierre-100">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Confirm({ open, onClose, onConfirm, title = "Confirmer la suppression", message, confirmLabel = "Supprimer" }: {
  open: boolean; onClose: () => void; onConfirm: () => Promise<void> | void; title?: string; message: ReactNode; confirmLabel?: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={open} onClose={onClose} title={title} footer={<>
      <Button variant="outline" onClick={onClose}>Annuler</Button>
      <Button variant="primary" loading={busy} onClick={async () => { setBusy(true); try { await onConfirm(); onClose(); } catch { /* toast déjà affiché */ } finally { setBusy(false); } }}>{confirmLabel}</Button>
    </>}>
      <p className="text-sm text-brun-700">{message}</p>
    </Modal>
  );
}

export function Field({ label, children, help, span = 1 }: { label: string; children: ReactNode; help?: string; span?: 1 | 2 }) {
  return (
    <label className={`block ${span === 2 ? "sm:col-span-2" : ""}`}>
      <span className="block text-[11px] font-bold text-brun-700 uppercase tracking-wide mb-1.5">{label}</span>
      {children}
      {help && <span className="block text-[11px] text-pierre mt-1">{help}</span>}
    </label>
  );
}

export function Empty({ text = "Aucun résultat", children }: { text?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <Inbox size={28} className="text-pierre-300 mb-2" />
      <p className="text-sm text-pierre">{text}</p>
      {children}
    </div>
  );
}

export function Loading() {
  return <div className="flex items-center justify-center py-16"><Loader2 size={22} className="animate-spin text-rouge" /></div>;
}

export function usePager<T>(rows: T[], size = 12) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const cur = Math.min(page, pages);
  return { page: cur, pages, setPage, slice: rows.slice((cur - 1) * size, cur * size), total: rows.length, size };
}

export function Pager({ page, pages, setPage, total, size, unit = "éléments" }: { page: number; pages: number; setPage: (n: number) => void; total: number; size: number; unit?: string }) {
  const from = total === 0 ? 0 : (page - 1) * size + 1;
  const to = Math.min(total, page * size);
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-pierre-100">
      <span className="text-xs text-pierre">{from}–{to} sur {total} {unit}</span>
      <div className="flex items-center gap-1">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="w-7 h-7 rounded-lg flex items-center justify-center text-pierre hover:bg-pierre-100 disabled:opacity-30" aria-label="Page précédente"><ChevronLeft size={14} /></button>
        {nums.map((n, i) => (
          <span key={n} className="flex items-center">
            {i > 0 && nums[i - 1] !== n - 1 && <span className="px-1 text-pierre text-xs">…</span>}
            <button onClick={() => setPage(n)} className={`min-w-7 h-7 px-1.5 rounded-lg text-xs font-medium ${n === page ? "bg-rouge text-white" : "text-pierre hover:bg-pierre-100"}`}>{n}</button>
          </span>
        ))}
        <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="w-7 h-7 rounded-lg flex items-center justify-center text-pierre hover:bg-pierre-100 disabled:opacity-30" aria-label="Page suivante"><ChevronRight size={14} /></button>
      </div>
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl min-w-[200px]" style={{ background: "#F2F0EC", border: "1px solid #DDD0BC" }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-pierre flex-shrink-0"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
      <input type="search" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="bg-transparent text-sm text-brun-700 outline-none placeholder-pierre w-full" />
    </div>
  );
}

export function Select({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: (string | { value: string; label: string })[]; label?: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="px-3 py-2 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 bg-white">
      {options.map((o) => typeof o === "string" ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative w-10 h-[22px] rounded-full transition-colors flex-shrink-0 ${checked ? "bg-vert" : "bg-pierre-200"}`}>
      <span className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow transition-all ${checked ? "left-[21px]" : "left-[3px]"}`} />
    </button>
  );
}
