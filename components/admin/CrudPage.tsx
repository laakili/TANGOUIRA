"use client";
import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Plus, Edit2, Trash2, ExternalLink, ArrowUp, ArrowDown, ImageOff } from "lucide-react";
import { useAdminCollection } from "@/lib/client/api";
import {
  PageHeader, StatGrid, Modal, Confirm, Field, Empty, Loading, Pager, usePager, SearchBox, Select,
  Button, ExportButton, Toggle, inputCls, card, cardShadow,
} from "./ui";

type Row = { id: string; [k: string]: unknown };

export type FieldType = "text" | "textarea" | "number" | "select" | "checkbox" | "image" | "images" | "tags" | "date" | "email" | "password" | "url" | "markdown";

export interface FieldDef {
  name: string;
  label: string;
  type?: FieldType;
  options?: (string | { value: string; label: string })[];
  required?: boolean;
  placeholder?: string;
  help?: string;
  span?: 1 | 2;
  min?: number;
  max?: number;
  step?: number;
  /** chemin imbriqué : "practicalInfo.hours" */
  onlyOnCreate?: boolean;
}

export interface Column<T> {
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
  hide?: "sm" | "md" | "lg";
}

export interface CrudConfig<T extends Row> {
  collection: string;
  title: string;
  singular: string;
  subtitle?: (rows: T[]) => ReactNode;
  columns: Column<T>[];
  fields: FieldDef[];
  defaults?: Partial<T>;
  search?: (row: T) => string;
  filters?: { label: string; all: string; options: string[]; get: (row: T) => string | string[] | undefined }[];
  stats?: (rows: T[]) => { label: string; value: ReactNode; color: string }[];
  order?: "position" | "recent";
  sortable?: boolean;
  publicHref?: (row: T) => string | null;
  extraActions?: (row: T, api: { update: (id: string, patch: Partial<T>, msg?: string | false) => Promise<T> }) => ReactNode;
  canCreate?: boolean;
  pageSize?: number;
  validate?: (data: Record<string, unknown>) => string | null;
  headerExtra?: ReactNode;
}

const getPath = (obj: Record<string, unknown>, path: string): unknown =>
  path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);

function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split(".");
  let cur = obj;
  keys.slice(0, -1).forEach((k) => {
    if (!cur[k] || typeof cur[k] !== "object") cur[k] = {};
    cur = cur[k] as Record<string, unknown>;
  });
  cur[keys[keys.length - 1]] = value;
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function Thumb({ src, alt, round }: { src?: string; alt: string; round?: boolean }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={`w-10 h-10 object-cover flex-shrink-0 ${round ? "rounded-full" : "rounded-lg"}`} />
  ) : (
    <div className={`w-10 h-10 flex items-center justify-center bg-pierre-100 text-pierre ${round ? "rounded-full" : "rounded-lg"}`}><ImageOff size={14} /></div>
  );
}

function FieldInput({ def, value, onChange }: { def: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const t = def.type ?? "text";
  if (t === "textarea" || t === "markdown") {
    return <textarea className={`${inputCls} ${t === "markdown" ? "font-mono text-xs min-h-[220px]" : "min-h-[90px]"}`} value={String(value ?? "")} placeholder={def.placeholder} required={def.required} onChange={(e) => onChange(e.target.value)} />;
  }
  if (t === "select") {
    return (
      <select className={inputCls} value={String(value ?? "")} required={def.required} onChange={(e) => onChange(e.target.value)}>
        {!def.required && <option value="">—</option>}
        {def.options?.map((o) => typeof o === "string" ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  }
  if (t === "checkbox") return <div className="pt-1"><Toggle checked={Boolean(value)} onChange={onChange} label={def.label} /></div>;
  if (t === "number") {
    return <input type="number" className={inputCls} value={value === undefined || value === null ? "" : String(value)} min={def.min} max={def.max} step={def.step ?? "any"} required={def.required} placeholder={def.placeholder}
      onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))} />;
  }
  if (t === "tags") {
    const arr = Array.isArray(value) ? (value as string[]) : [];
    return <input className={inputCls} defaultValue={arr.join(", ")} placeholder={def.placeholder ?? "Séparés par des virgules"} onChange={(e) => onChange(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />;
  }
  if (t === "images") {
    const arr = Array.isArray(value) ? (value as string[]) : [];
    return (
      <div className="space-y-2">
        <textarea className={`${inputCls} font-mono text-xs min-h-[70px]`} defaultValue={arr.join("\n")} placeholder="Une URL d'image par ligne" onChange={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))} />
        {arr.length > 0 && <div className="flex gap-2 flex-wrap">{arr.slice(0, 6).map((u) => <Thumb key={u} src={u} alt="" />)}</div>}
      </div>
    );
  }
  if (t === "image") {
    return (
      <div className="flex items-center gap-3">
        <input type="url" className={inputCls} value={String(value ?? "")} required={def.required} placeholder={def.placeholder ?? "https://…"} onChange={(e) => onChange(e.target.value)} />
        <Thumb src={value ? String(value) : undefined} alt="" />
      </div>
    );
  }
  const type = t === "password" ? "password" : t === "email" ? "email" : t === "date" ? "date" : t === "url" ? "url" : "text";
  return <input type={type} className={inputCls} value={String(value ?? "")} required={def.required} placeholder={def.placeholder} autoComplete={t === "password" ? "new-password" : undefined} onChange={(e) => onChange(e.target.value)} />;
}

export function RecordForm({ fields, values, setValues, isNew }: { fields: FieldDef[]; values: Record<string, unknown>; setValues: (v: Record<string, unknown>) => void; isNew: boolean }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {fields.filter((f) => !f.onlyOnCreate || isNew).map((f) => (
        <Field key={f.name} label={f.label + (f.required ? " *" : "")} help={f.help} span={f.span ?? (["textarea", "markdown", "images", "image"].includes(f.type ?? "") ? 2 : 1)}>
          <FieldInput def={f} value={getPath(values, f.name)} onChange={(v) => { const next = structuredClone(values); setPath(next, f.name, v); setValues(next); }} />
        </Field>
      ))}
    </div>
  );
}

export default function CrudPage<T extends Row>(cfg: CrudConfig<T>) {
  const { rows, loading, error, create, update, remove, move } = useAdminCollection<T>(cfg.collection, { order: cfg.order });
  const [q, setQ] = useState(() => (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("q") ?? "" : ""));
  const [filterVals, setFilterVals] = useState<string[]>(() => (cfg.filters ?? []).map((f) => f.all));
  const [editing, setEditing] = useState<T | null>(null);
  const [creating, setCreating] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<T | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => rows.filter((r) => {
    if (q && cfg.search && !norm(cfg.search(r)).includes(norm(q))) return false;
    return (cfg.filters ?? []).every((f, i) => {
      if (filterVals[i] === f.all) return true;
      const v = f.get(r);
      return Array.isArray(v) ? v.includes(filterVals[i]) : v === filterVals[i];
    });
  }), [rows, q, filterVals, cfg]);

  const pager = usePager(filtered, cfg.pageSize ?? 12);
  const open = editing !== null || creating;

  const startCreate = () => { setValues(structuredClone((cfg.defaults ?? {}) as Record<string, unknown>)); setFormError(null); setCreating(true); };
  const startEdit = (r: T) => { setValues(structuredClone(r) as Record<string, unknown>); setFormError(null); setEditing(r); };
  const close = () => { setEditing(null); setCreating(false); };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const missing = cfg.fields.filter((f) => f.required && (!f.onlyOnCreate || creating)).find((f) => { const v = getPath(values, f.name); return v === undefined || v === null || v === ""; });
    if (missing) { setFormError(`Le champ « ${missing.label} » est requis`); return; }
    const err = cfg.validate?.(values);
    if (err) { setFormError(err); return; }
    setSaving(true);
    try {
      if (creating) await create(values as Partial<T>, `${cfg.singular} ajouté(e)`);
      else if (editing) await update(editing.id, values as Partial<T>);
      close();
    } catch (e) { setFormError((e as Error).message); } finally { setSaving(false); }
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title={cfg.title} subtitle={cfg.subtitle ? cfg.subtitle(rows) : `${rows.length} élément(s)`}>
        {cfg.headerExtra}
        <ExportButton collection={cfg.collection} />
        {cfg.canCreate !== false && <Button variant="primary" onClick={startCreate}><Plus size={13} /> Ajouter</Button>}
      </PageHeader>

      {cfg.stats && !loading && <StatGrid items={cfg.stats(rows)} />}

      {(cfg.search || cfg.filters?.length) && (
        <div className={`${card} p-4`} style={cardShadow}>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
            {cfg.search && <SearchBox value={q} onChange={(v) => { setQ(v); pager.setPage(1); }} placeholder={`Rechercher…`} />}
            {cfg.filters?.map((f, i) => (
              <Select key={f.label} label={f.label} value={filterVals[i]} onChange={(v) => { setFilterVals((s) => s.map((x, j) => (j === i ? v : x))); pager.setPage(1); }}
                options={[f.all, ...(f.options.length ? f.options : [...new Set(rows.flatMap((r) => { const v = f.get(r); return v === undefined ? [] : Array.isArray(v) ? v : [v]; }))].sort())]} />
            ))}
          </div>
        </div>
      )}

      <div className={`${card} overflow-hidden`} style={cardShadow}>
        {loading ? <Loading /> : error ? <Empty text={error} /> : filtered.length === 0 ? (
          <Empty text={rows.length ? "Aucun résultat pour ces filtres" : "Aucun élément pour le moment"}>
            {cfg.canCreate !== false && !rows.length && <Button variant="primary" className="mt-3" onClick={startCreate}><Plus size={13} /> Ajouter</Button>}
          </Empty>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                    {cfg.columns.map((c) => (
                      <th key={c.label} className={`px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide ${c.hide ? `hidden ${c.hide}:table-cell` : ""}`}>{c.label}</th>
                    ))}
                    <th className="px-4 py-3 text-right text-xs font-bold text-pierre uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pierre-100">
                  {pager.slice.map((r) => {
                    const href = cfg.publicHref?.(r);
                    const idx = rows.indexOf(r);
                    return (
                      <tr key={r.id} className="hover:bg-[#FAF8F4] transition-colors">
                        {cfg.columns.map((c) => (
                          <td key={c.label} className={`px-4 py-3 ${c.className ?? ""} ${c.hide ? `hidden ${c.hide}:table-cell` : ""}`}>{c.render(r)}</td>
                        ))}
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {cfg.extraActions?.(r, { update })}
                            {cfg.sortable && !q && (
                              <>
                                <button disabled={idx <= 0} onClick={() => move(r.id, "up")} className="p-1.5 rounded-lg text-pierre hover:bg-pierre-100 disabled:opacity-25" title="Monter"><ArrowUp size={13} /></button>
                                <button disabled={idx >= rows.length - 1} onClick={() => move(r.id, "down")} className="p-1.5 rounded-lg text-pierre hover:bg-pierre-100 disabled:opacity-25" title="Descendre"><ArrowDown size={13} /></button>
                              </>
                            )}
                            {href && <Link href={href} target="_blank" className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100" title="Voir sur le site"><ExternalLink size={13} /></Link>}
                            <button onClick={() => startEdit(r)} className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100" title="Modifier"><Edit2 size={13} /></button>
                            <button onClick={() => setToDelete(r)} className="p-1.5 rounded-lg text-pierre hover:text-rouge hover:bg-[#FEF1EF]" title="Supprimer"><Trash2 size={13} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pager {...pager} />
          </>
        )}
      </div>

      <Modal open={open} onClose={close} wide title={creating ? `Ajouter — ${cfg.singular}` : `Modifier — ${cfg.singular}`}
        footer={<>
          <Button variant="outline" onClick={close}>Annuler</Button>
          <Button variant="primary" loading={saving} onClick={() => submit()}>{creating ? "Créer" : "Enregistrer"}</Button>
        </>}>
        <form onSubmit={submit}>
          <RecordForm fields={cfg.fields} values={values} setValues={setValues} isNew={creating} />
          {formError && <p className="mt-4 text-sm text-rouge bg-[#FEF1EF] rounded-xl px-3 py-2">{formError}</p>}
          <button type="submit" className="hidden" />
        </form>
      </Modal>

      <Confirm open={toDelete !== null} onClose={() => setToDelete(null)}
        message={<>Supprimer définitivement <strong>{toDelete ? String(toDelete.name ?? toDelete.title ?? toDelete.ref ?? toDelete.id) : ""}</strong> ? Cette action est irréversible.</>}
        onConfirm={async () => { if (toDelete) await remove(toDelete.id); }} />
    </div>
  );
}
