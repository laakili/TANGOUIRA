/** Squelette affiché pendant le chargement de la page Destinations. */
export default function Loading() {
  return (
    <div className="min-h-screen" style={{ background: "#F7F2EB" }} aria-busy="true" aria-label="Chargement des destinations">
      <div className="pt-20 pb-16" style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}>
        <div className="max-w-xl mx-auto px-4 text-center space-y-4 py-10">
          <div className="h-3 w-40 mx-auto rounded-full bg-white/10 animate-pulse" />
          <div className="h-12 w-72 mx-auto rounded-xl bg-white/10 animate-pulse" />
          <div className="h-4 w-96 max-w-full mx-auto rounded-full bg-white/10 animate-pulse" />
          <div className="h-12 w-full rounded-2xl bg-white/10 animate-pulse mt-6" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-2 mb-6">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-9 w-24 rounded-full animate-pulse" style={{ background: "#EDE4D6" }} />)}</div>
        <div className="h-[420px] rounded-2xl animate-pulse mb-5" style={{ background: "#EDE4D6" }} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-[340px] rounded-2xl animate-pulse" style={{ background: "#EDE4D6" }} />)}
        </div>
      </div>
    </div>
  );
}
