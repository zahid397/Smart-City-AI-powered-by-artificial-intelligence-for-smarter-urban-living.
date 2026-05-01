/**
 * Global ambient background — soft light medical canvas with airy
 * indigo/violet glows. Render once at the top of any page.
 */
export default function AmbientBackground() {
  return (
    <>
      {/* Subtle grid */}
      <div className="fixed inset-0 grid-bg pointer-events-none z-0 opacity-60" />

      {/* Soft top-left indigo wash */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(1200px 800px at 0% 0%, rgba(79,70,229,0.08), transparent 60%), radial-gradient(900px 700px at 100% 0%, rgba(168,85,247,0.07), transparent 60%), radial-gradient(900px 700px at 100% 100%, rgba(6,182,212,0.05), transparent 60%)",
        }}
      />

      {/* Floating ambient orbs */}
      <div className="orb top-24 left-10 h-[28rem] w-[28rem] bg-indigo-300/20 animate-pulse" />
      <div className="orb bottom-24 right-10 h-80 w-80 bg-violet-300/20 animate-pulse animation-delay-1000" />
      <div className="orb top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 bg-fuchsia-200/15 animate-pulse animation-delay-2000" />
    </>
  );
}
