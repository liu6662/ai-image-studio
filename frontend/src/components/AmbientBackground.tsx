export default function AmbientBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Top-left warm amber orb — drifting slowly */}
      <div
        className="ambient-orb w-[800px] h-[500px] bg-amber-400/[0.05] -top-32 -left-32"
        style={{ animation: 'drift-slow 20s ease-in-out infinite' }}
      />

      {/* Bottom-right terracotta orb — drifting in reverse */}
      <div
        className="ambient-orb w-[600px] h-[400px] bg-orange-300/[0.04] -bottom-20 -right-20"
        style={{ animation: 'drift-slow 25s ease-in-out infinite reverse' }}
      />

      {/* Center subtle warm pulse */}
      <div
        className="ambient-orb w-[500px] h-[300px] bg-amber-300/[0.04]
                    top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ animation: 'pulse-glow 8s ease-in-out infinite' }}
      />
    </div>
  );
}
