import { useEffect, useMemo, useState } from "react";
import {
  ENTITY_DEFINITIONS,
  type EntityEquippedState,
  type EntityId,
  type UserEntityProfile,
} from "@/lib/entity";
import { useApp } from "@/lib/app-context";
import { fetchEntityProfile } from "@/lib/entity-store";
import { cn } from "@/lib/utils";

interface EntityViewerProps {
  entityId: EntityId;
  customization?: Partial<EntityEquippedState>;
  size?: "xs" | "sm" | "md" | "lg" | "hero";
  interactive?: boolean;
  className?: string;
  showAura?: boolean;
}

const SIZE_MAP = {
  xs: "w-8 h-8",
  sm: "w-14 h-14",
  md: "w-32 h-32",
  lg: "w-56 h-56",
  hero: "w-72 h-72 sm:w-96 sm:h-96",
};

export function EntityViewer({
  entityId,
  customization,
  size = "md",
  className = "",
  showAura = true,
}: EntityViewerProps) {
  const def = ENTITY_DEFINITIONS[entityId] || ENTITY_DEFINITIONS.nova;

  const colorConfig = useMemo(() => {
    switch (entityId) {
      case "onyx":
        return {
          primary: customization?.skinId === "skin_onyx_bloodline" ? "#ef4444" : "#a78bfa",
          coreDark: "#09090b",
          coreMid: "#18181b",
          coreLight: "#27272a",
          glow: "rgba(139, 92, 246, 0.4)",
          accent: "#c4b5fd",
        };
      case "flux":
        return {
          primary: customization?.skinId === "skin_flux_overclock" ? "#10b981" : "#38bdf8",
          coreDark: "#082f49",
          coreMid: "#0369a1",
          coreLight: "#38bdf8",
          glow: "rgba(6, 182, 212, 0.5)",
          accent: "#67e8f9",
        };
      case "aether":
        return {
          primary: "#fbbf24",
          coreDark: "#451a03",
          coreMid: "#b45309",
          coreLight: "#fde047",
          glow: "rgba(245, 158, 11, 0.6)",
          accent: "#fef08a",
        };
      case "nova":
      default:
        return {
          primary: customization?.skinId === "skin_nova_chroma" ? "#e879f9" : "#c084fc",
          coreDark: "#3b0764",
          coreMid: "#7e22ce",
          coreLight: "#e9d5ff",
          glow: "rgba(168, 85, 247, 0.5)",
          accent: "#f3e8ff",
        };
    }
  }, [entityId, customization?.skinId]);

  return (
    <div
      className={`relative flex items-center justify-center select-none ${SIZE_MAP[size]} ${className}`}
      style={{ perspective: "1000px" }}
    >
      {/* Background Aura Glow */}
      {showAura && (
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-60 animate-pulse transition-all duration-700 pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${colorConfig.glow} 0%, rgba(0,0,0,0) 70%)`,
          }}
        />
      )}

      {/* SVG Procedural Entity */}
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full relative z-10 overflow-visible transition-transform duration-500 hover:scale-105"
      >
        <defs>
          <filter id={`glow-${entityId}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <linearGradient id={`grad-${entityId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colorConfig.coreLight} />
            <stop offset="50%" stopColor={colorConfig.coreMid} />
            <stop offset="100%" stopColor={colorConfig.coreDark} />
          </linearGradient>

          <radialGradient id={`pulse-${entityId}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={colorConfig.accent} stopOpacity="0.9" />
            <stop offset="70%" stopColor={colorConfig.primary} stopOpacity="0.4" />
            <stop offset="100%" stopColor={colorConfig.primary} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Stage Particles */}
        <g opacity="0.6">
          <circle cx="35" cy="45" r="1.5" fill={colorConfig.primary} className="animate-ping" style={{ animationDuration: "3s" }} />
          <circle cx="165" cy="55" r="1.8" fill={colorConfig.accent} className="animate-ping" style={{ animationDuration: "4s" }} />
          <circle cx="150" cy="155" r="1.5" fill={colorConfig.primary} className="animate-ping" style={{ animationDuration: "2.5s" }} />
          <circle cx="45" cy="145" r="2" fill={colorConfig.accent} className="animate-ping" style={{ animationDuration: "3.5s" }} />
        </g>

        {/* ======================================================== */}
        {/* NOVA: Crystalline Core + Dual Tilted Orbital Rings       */}
        {/* ======================================================== */}
        {entityId === "nova" && (
          <g>
            {/* Outer Orbital Ring 1 */}
            <ellipse
              cx="100"
              cy="100"
              rx="74"
              ry="26"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="2.5"
              strokeDasharray="14 8 22 10"
              opacity="0.85"
              transform="rotate(-28 100 100)"
              filter={`url(#glow-${entityId})`}
            />

            {/* Outer Orbital Ring 2 */}
            <ellipse
              cx="100"
              cy="100"
              rx="78"
              ry="24"
              fill="none"
              stroke={colorConfig.accent}
              strokeWidth="1.8"
              strokeDasharray="8 6 18 8"
              opacity="0.75"
              transform="rotate(38 100 100)"
              filter={`url(#glow-${entityId})`}
            />

            {/* Orbiting Satellite Shards */}
            <g transform="rotate(45 100 100)">
              <polygon points="100,24 104,32 100,40 96,32" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
              <polygon points="100,160 104,168 100,176 96,168" fill={colorConfig.primary} filter={`url(#glow-${entityId})`} />
            </g>

            {/* Core Glow Disc */}
            <circle cx="100" cy="100" r="32" fill={`url(#pulse-${entityId})`} />

            {/* Central Multifaceted Octahedral Crystal */}
            <g filter={`url(#glow-${entityId})`}>
              <polygon points="100,48 136,100 100,118 64,100" fill={colorConfig.coreMid} opacity="0.9" />
              <polygon points="100,48 100,118 64,100" fill={colorConfig.coreLight} opacity="0.8" />
              <polygon points="100,118 136,100 100,152 64,100" fill={colorConfig.coreDark} />
              <polygon points="100,118 100,152 64,100" fill={colorConfig.coreMid} opacity="0.7" />
              {/* Inner Radiant Crystal Seam */}
              <line x1="100" y1="48" x2="100" y2="152" stroke={colorConfig.accent} strokeWidth="1.5" opacity="0.9" />
              <line x1="64" y1="100" x2="136" y2="100" stroke={colorConfig.accent} strokeWidth="1.2" opacity="0.7" />
            </g>
          </g>
        )}

        {/* ======================================================== */}
        {/* ONYX: Floating Obsidian Fragments + Violet Singularity   */}
        {/* ======================================================== */}
        {entityId === "onyx" && (
          <g>
            {/* Gravitational Distortion Rings */}
            <circle cx="100" cy="100" r="62" fill="none" stroke="#27272a" strokeWidth="1" strokeDasharray="4 8" opacity="0.6" />
            <circle cx="100" cy="100" r="44" fill="none" stroke={colorConfig.primary} strokeWidth="1.2" strokeDasharray="12 12" opacity="0.4" />

            {/* Central Singularity Void */}
            <circle cx="100" cy="100" r="24" fill="#09090b" stroke={colorConfig.primary} strokeWidth="2" filter={`url(#glow-${entityId})`} />
            <circle cx="100" cy="100" r="16" fill="#000000" />
            <circle cx="100" cy="100" r="8" fill={colorConfig.primary} opacity="0.8" className="animate-pulse" />

            {/* Orbiting Obsidian Fragments */}
            <polygon points="100,32 110,48 102,62 90,46" fill="#18181b" stroke={colorConfig.primary} strokeWidth="1" />
            <polygon points="156,76 168,92 152,106 142,88" fill="#27272a" stroke={colorConfig.primary} strokeWidth="1" />
            <polygon points="144,142 132,158 118,146 128,130" fill="#18181b" stroke={colorConfig.primary} strokeWidth="1" />
            <polygon points="56,146 44,130 58,114 70,130" fill="#27272a" stroke={colorConfig.primary} strokeWidth="1" />
            <polygon points="42,70 54,84 40,98 28,82" fill="#18181b" stroke={colorConfig.primary} strokeWidth="1" />

            {/* Internal Glowing Violet Fracture Lines */}
            <path
              d="M100,76 L108,94 L94,104 L102,124"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="2"
              strokeLinecap="round"
              filter={`url(#glow-${entityId})`}
            />
          </g>
        )}

        {/* ======================================================== */}
        {/* FLUX: Futuristic Segmented Hexagon + Electric Arcs       */}
        {/* ======================================================== */}
        {entityId === "flux" && (
          <g>
            {/* Outer Hex Energy Field */}
            <polygon
              points="100,26 162,62 162,138 100,174 38,138 38,62"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="1.5"
              strokeDasharray="16 10"
              opacity="0.6"
            />

            {/* Segmented Conduit Shielding */}
            <path d="M100,42 L146,68 L146,100" fill="none" stroke={colorConfig.coreMid} strokeWidth="5" strokeLinecap="round" />
            <path d="M146,112 L146,132 L100,158" fill="none" stroke={colorConfig.coreMid} strokeWidth="5" strokeLinecap="round" />
            <path d="M88,158 L54,132 L54,112" fill="none" stroke={colorConfig.coreMid} strokeWidth="5" strokeLinecap="round" />
            <path d="M54,100 L54,68 L88,42" fill="none" stroke={colorConfig.coreMid} strokeWidth="5" strokeLinecap="round" />

            {/* Central Hex Plasma Core */}
            <polygon
              points="100,64 128,80 128,120 100,136 72,120 72,80"
              fill={`url(#grad-${entityId})`}
              stroke={colorConfig.accent}
              strokeWidth="2"
              filter={`url(#glow-${entityId})`}
            />

            {/* High-voltage Electric Discharge Arcs */}
            <path
              d="M100,64 L106,44 L98,34 L104,22"
              fill="none"
              stroke={colorConfig.accent}
              strokeWidth="2"
              strokeLinecap="round"
              filter={`url(#glow-${entityId})`}
            />
            <path
              d="M128,120 L146,134 L154,148"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="1.8"
              strokeLinecap="round"
              filter={`url(#glow-${entityId})`}
            />
            <path
              d="M72,120 L52,136 L42,148"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="1.8"
              strokeLinecap="round"
              filter={`url(#glow-${entityId})`}
            />
          </g>
        )}

        {/* ======================================================== */}
        {/* AETHER: Radiant Celestial Crystal + Solar Tori & Rays    */}
        {/* ======================================================== */}
        {entityId === "aether" && (
          <g>
            {/* Radiant Solar Rays */}
            <g opacity="0.45" stroke={colorConfig.primary} strokeWidth="1.5">
              <line x1="100" y1="20" x2="100" y2="44" />
              <line x1="100" y1="156" x2="100" y2="180" />
              <line x1="20" y1="100" x2="44" y2="100" />
              <line x1="156" y1="100" x2="180" y2="100" />
              <line x1="42" y1="42" x2="60" y2="60" />
              <line x1="158" y1="158" x2="140" y2="140" />
              <line x1="158" y1="42" x2="140" y2="60" />
              <line x1="42" y1="158" x2="60" y2="140" />
            </g>

            {/* Gilded Concentric Rings */}
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="1.8"
              strokeDasharray="20 12 8 12"
              opacity="0.8"
              filter={`url(#glow-${entityId})`}
            />
            <circle
              cx="100"
              cy="100"
              r="52"
              fill="none"
              stroke={colorConfig.accent}
              strokeWidth="1.2"
              strokeDasharray="6 8"
              opacity="0.7"
            />

            {/* Central Radiant Sun Crystal */}
            <polygon
              points="100,44 126,82 144,100 126,118 100,156 74,118 56,100 74,82"
              fill={`url(#grad-${entityId})`}
              stroke={colorConfig.accent}
              strokeWidth="2.5"
              filter={`url(#glow-${entityId})`}
            />

            {/* Inner Refractive Facets */}
            <polygon points="100,44 100,156 126,100" fill={colorConfig.coreLight} opacity="0.65" />
            <polygon points="100,44 100,156 74,100" fill={colorConfig.coreMid} opacity="0.5" />
            <circle cx="100" cy="100" r="12" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
          </g>
        )}
      </svg>
    </div>
  );
}

export function PlayerEntity({
  uid,
  entityId,
  size = "xs",
  className = "",
  showAura = false,
  winner = false,
}: {
  uid?: string;
  entityId?: EntityId;
  size?: "xs" | "sm" | "md" | "lg" | "hero";
  className?: string;
  showAura?: boolean;
  winner?: boolean;
}) {
  const { fb } = useApp();
  const [profile, setProfile] = useState<UserEntityProfile | null>(null);

  useEffect(() => {
    if (!fb || !uid) return;
    let active = true;
    fetchEntityProfile(fb.db, uid)
      .then((p) => {
        if (active) setProfile(p);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [fb, uid]);

  const activeId = entityId || profile?.activeEntityId || "nova";
  const custom = profile?.customizations?.[activeId];

  return (
    <div className={cn("relative flex items-center justify-center", winner && "animate-pulse scale-110", className)}>
      <EntityViewer
        entityId={activeId}
        customization={custom}
        size={size}
        showAura={showAura || winner}
      />
    </div>
  );
}
