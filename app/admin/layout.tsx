"use client";
import { useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Bell, Search, Menu, X } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="fixed inset-0 z-[100] flex overflow-hidden" style={{ background: "#F2F0EC", fontFamily: "var(--font-body)" }}>

      {/* Sidebar — desktop */}
      <div className="hidden lg:block h-full">
        <AdminSidebar />
      </div>

      {/* Sidebar — mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-encre/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full">
            <AdminSidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top header */}
        <header
          className="flex-shrink-0 flex items-center justify-between px-5 h-14 border-b"
          style={{ background: "rgba(253,250,244,.97)", backdropFilter: "blur(12px)", borderColor: "#E2D4C4" }}
        >
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-1.5 rounded-lg text-pierre hover:bg-pierre-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            {/* Search */}
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm"
              style={{ background: "#EDE4D6", border: "1px solid #DDD0BC" }}
            >
              <Search size={14} className="text-pierre" />
              <input
                type="text"
                placeholder="Rechercher dans l'admin..."
                className="bg-transparent outline-none text-brun-700 placeholder-pierre w-52 text-sm"
              />
              <kbd className="hidden sm:block text-[10px] text-pierre px-1.5 py-0.5 rounded bg-white border border-pierre-200 font-mono">⌘K</kbd>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <button className="relative p-2 rounded-xl text-pierre hover:bg-pierre-100 transition-colors">
              <Bell size={17} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rouge border-2 border-white" />
            </button>

            {/* Site link */}
            <a
              href="/"
              target="_blank"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-pierre hover:text-encre hover:bg-pierre-100 transition-all"
            >
              Voir le site →
            </a>

            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-rouge flex items-center justify-center text-white text-xs font-bold cursor-pointer ml-1">
              MT
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
