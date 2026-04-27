/**
 * Global ambient background — animated grid + 3 blurred orbs.
 * Render once at the top of any page (Landing, Auth, DashboardLayout).
 */
export default function AmbientBackground() {
  return (
    <>
      {/* Animated grid */}
      <div className="fixed inset-0 grid-bg pointer-events-none z-0" />

      {/* Radial vignette to keep edges dark */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(2,8,23,0.85) 100%)",
        }}
      />

      {/* Ambient orbs */}
      <div className="orb top-20 left-20 h-96 w-96 bg-cyan-500/10 animate-pulse" />
      <div className="orb bottom-20 right-20 h-80 w-80 bg-blue-500/10 animate-pulse animation-delay-1000" />
      <div className="orb top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 bg-purple-500/[0.07] animate-pulse animation-delay-2000" />
    </>
  );
}
