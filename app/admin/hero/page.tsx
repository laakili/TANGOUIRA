"use client";

import { useState, useEffect } from "react";
import {
  getHeroSlides, addHeroSlide, updateHeroSlide,
  deleteHeroSlide, reorderHeroSlides, resetHeroToDefault,
} from "@/lib/heroStore";
import type { HeroSlide } from "@/lib/heroData";
import { toast } from "@/lib/client/api";
import {
  Plus, Trash2, Eye, EyeOff, ArrowUp, ArrowDown,
  Edit2, RotateCcw, Save, X, Image,
} from "lucide-react";

const GOLD = "#C9A227";
const WINE = "#1C0505";

export default function AdminHeroPage() {
  const [slides,   setSlides]   = useState<HeroSlide[]>([]);
  const [editing,  setEditing]  = useState<HeroSlide | null>(null);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [showAdd,  setShowAdd]  = useState(false);
  const [saved,    setSaved]    = useState(false);

  const [form, setForm] = useState({
    city: "", label: "", region: "", tagline: "",
    image: "", panoramaUrl: "", active: true,
  });

  const reload = () => getHeroSlides().then(setSlides).catch((e) => toast.error(e.message));

  useEffect(() => { reload(); }, []);

  const run = async (fn: () => Promise<unknown>, msg?: string) => {
    try { await fn(); if (msg) toast.success(msg); } catch (e) { toast.error((e as Error).message); }
    await reload();
  };

  const handleEdit = (s: HeroSlide) => {
    setEditing(s);
    setForm({
      city: s.city, label: s.label, region: s.region,
      tagline: s.tagline, image: s.image,
      panoramaUrl: s.panoramaUrl ?? "", active: s.active,
    });
    setShowAdd(false);
  };

  const handleSave = async () => {
    if (!form.city.trim() || !form.image.trim()) { toast.error("La ville et l'image sont obligatoires"); return; }
    if (editing) {
      await run(() => updateHeroSlide(editing.id, {
        city: form.city, label: form.label, region: form.region,
        tagline: form.tagline, image: form.image,
        panoramaUrl: form.panoramaUrl || undefined,
        active: form.active,
      }), "Slide mise à jour");
      setEditing(null);
    } else {
      await run(() => addHeroSlide({
        city: form.city, label: form.label, region: form.region,
        tagline: form.tagline, image: form.image,
        panoramaUrl: form.panoramaUrl || undefined,
        active: form.active,
      }), "Slide ajoutée");
      setShowAdd(false);
    }
    setForm({ city: "", label: "", region: "", tagline: "", image: "", panoramaUrl: "", active: true });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = (id: string) => {
    setToDelete(null);
    run(() => deleteHeroSlide(id), "Slide supprimée");
  };

  const handleToggle = (s: HeroSlide) => run(() => updateHeroSlide(s.id, { active: !s.active }), s.active ? "Slide masquée" : "Slide activée");

  const handleReorder = (id: string, dir: "up" | "down") => run(() => reorderHeroSlides(id, dir));

  const handleReset = () => run(() => resetHeroToDefault(), "Slides par défaut restaurées");

  const openAdd = () => {
    setEditing(null);
    setForm({ city: "", label: "", region: "", tagline: "", image: "", panoramaUrl: "", active: true });
    setShowAdd(true);
  };

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Hero 360°</h1>
          <p className="text-pierre text-sm mt-0.5">
            {slides.filter(s => s.active).length} slides actives · {slides.length} au total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-pierre border border-pierre-200 hover:bg-pierre-100 transition-colors"
          >
            <RotateCcw size={12} /> Réinitialiser
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-colors"
            style={{ background: `linear-gradient(135deg,${WINE},#2A0808)` }}
          >
            <Plus size={13} /> Ajouter un slide
          </button>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white" style={{ background: "#1E6B5A" }}>
          <Save size={13} /> Sauvegardé avec succès
        </div>
      )}

      {/* Slides list */}
      <div className="space-y-3">
        {slides.map((s, i) => (
          <div
            key={s.id}
            className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden flex items-stretch gap-0"
            style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)", opacity: s.active ? 1 : 0.55 }}
          >
            {/* Thumbnail */}
            <div className="relative w-32 flex-shrink-0 overflow-hidden">
              <img src={s.image} alt={s.city} className="absolute inset-0 w-full h-full object-cover" />
              {s.panoramaUrl && (
                <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold text-white bg-black/60">
                  360°
                </div>
              )}
              <div className="absolute bottom-1.5 right-1.5 w-5 h-5 rounded flex items-center justify-center text-[10px] font-black text-white bg-black/50">
                {i + 1}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 px-4 py-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-encre text-sm">{s.city}</div>
                  <div className="text-pierre text-xs mt-0.5">{s.label} · {s.region}</div>
                  <div className="text-pierre text-xs mt-1 italic opacity-70 line-clamp-1">{s.tagline}</div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {/* Reorder */}
                  <button
                    onClick={() => handleReorder(s.id, "up")}
                    disabled={i === 0}
                    className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    onClick={() => handleReorder(s.id, "down")}
                    disabled={i === slides.length - 1}
                    className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowDown size={13} />
                  </button>
                  {/* Toggle active */}
                  <button
                    onClick={() => handleToggle(s)}
                    className={`p-1.5 rounded-lg transition-colors ${s.active ? "text-emerald-600 hover:bg-emerald-50" : "text-pierre hover:bg-pierre-100"}`}
                    title={s.active ? "Désactiver" : "Activer"}
                  >
                    {s.active ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  {/* Edit */}
                  <button
                    onClick={() => handleEdit(s)}
                    className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100 transition-colors"
                  >
                    <Edit2 size={13} />
                  </button>
                  {/* Delete */}
                  <button
                    onClick={() => setToDelete(s.id)}
                    className="p-1.5 rounded-lg text-pierre hover:text-rouge hover:bg-rouge/8 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* URLs preview */}
              {s.panoramaUrl && (
                <div className="mt-2 flex items-center gap-1.5 text-[10px]" style={{ color: GOLD }}>
                  <span className="w-1.5 h-1.5 rounded-full inline-block bg-current" />
                  Panorama 360° configuré
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit form panel */}
      {(showAdd || editing) && (
        <div className="bg-white rounded-2xl border border-pierre-200/60 p-5" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-encre text-base" style={{ fontFamily: "var(--font-display)" }}>
              {editing ? `Modifier — ${editing.city}` : "Nouveau slide"}
            </h2>
            <button onClick={() => { setEditing(null); setShowAdd(false); }} className="p-1.5 rounded-lg text-pierre hover:bg-pierre-100 transition-colors">
              <X size={15} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: "city",    label: "Ville",         placeholder: "Ex: Fès" },
              { key: "label",   label: "Sous-titre",    placeholder: "Ex: Capitale Spirituelle" },
              { key: "region",  label: "Région",        placeholder: "Ex: Fès-Meknès" },
              { key: "tagline", label: "Accroche",      placeholder: "Ex: Labyrinthe millénaire..." },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">{label}</label>
                <input
                  type="text"
                  placeholder={placeholder}
                  value={(form as any)[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 focus:border-or/40 transition-colors"
                />
              </div>
            ))}

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">Image de fond (URL)</label>
              <div className="relative">
                <Image size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-pierre" />
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={form.image}
                  onChange={e => setForm(f => ({ ...f, image: e.target.value }))}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 focus:border-or/40 transition-colors"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">
                Panorama 360° (URL) <span className="text-pierre font-normal normal-case ml-1">— optionnel</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold rounded" style={{ color: GOLD }}>360</span>
                <input
                  type="url"
                  placeholder="https://... (fichier .jpg équirectangulaire)"
                  value={form.panoramaUrl}
                  onChange={e => setForm(f => ({ ...f, panoramaUrl: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 focus:border-or/40 transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={e => setForm(f => ({ ...f, active: e.target.checked }))}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-pierre-200 rounded-full peer peer-checked:bg-emerald-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:bg-white after:rounded-full after:shadow after:transition-transform peer-checked:after:translate-x-4" />
                <span className="ml-2 text-xs font-semibold text-encre">Activer ce slide</span>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-5 pt-4 border-t border-pierre-100">
            <button
              onClick={() => { setEditing(null); setShowAdd(false); }}
              className="flex-1 py-2.5 rounded-xl border border-pierre-200 text-pierre text-sm font-medium hover:bg-pierre-100 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white transition-colors"
              style={{ background: `linear-gradient(135deg,${WINE},#2A0808)` }}
            >
              <Save size={13} />
              {editing ? "Enregistrer" : "Créer le slide"}
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-encre/50 backdrop-blur-sm" onClick={() => setToDelete(null)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-bold text-encre text-lg mb-2" style={{ fontFamily: "var(--font-display)" }}>
              Supprimer ce slide ?
            </h3>
            <p className="text-pierre text-sm mb-6">
              «&nbsp;{slides.find(s => s.id === toDelete)?.city}&nbsp;» sera retiré définitivement du carousel hero.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleDelete(toDelete)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-rouge hover:bg-rouge/90 transition-colors"
              >
                Supprimer
              </button>
              <button
                onClick={() => setToDelete(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-pierre border border-pierre-200 hover:bg-pierre-100 transition-colors"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
