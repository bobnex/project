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
      case "verdant":
        return {
          primary: "#10b981",
          coreDark: "#022c22",
          coreMid: "#065f46",
          coreLight: "#34d399",
          glow: "rgba(16, 185, 129, 0.55)",
          accent: "#6ee7b7",
        };
      case "inferno":
        return {
          primary: "#ef4444",
          coreDark: "#450a0a",
          coreMid: "#b91c1c",
          coreLight: "#f87171",
          glow: "rgba(239, 68, 68, 0.65)",
          accent: "#fca5a5",
        };
      case "titan":
        return {
          primary: "#d97706",
          coreDark: "#451a03",
          coreMid: "#78350f",
          coreLight: "#fbbf24",
          glow: "rgba(217, 119, 6, 0.5)",
          accent: "#fde68a",
        };
      case "frost":
        return {
          primary: "#38bdf8",
          coreDark: "#0c4a6e",
          coreMid: "#0284c7",
          coreLight: "#bae6fd",
          glow: "rgba(56, 189, 248, 0.55)",
          accent: "#e0f2fe",
        };
      case "void":
        return {
          primary: "#a855f7",
          coreDark: "#050507",
          coreMid: "#09090b",
          coreLight: "#3b0764",
          glow: "rgba(168, 85, 247, 0.7)",
          accent: "#e9d5ff",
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

        {/* NOVA: Crystalline Core + Dual Tilted Orbital Rings */}
        {entityId === "nova" && (
          <g>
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
            <g transform="rotate(45 100 100)">
              <polygon points="100,24 104,32 100,40 96,32" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
              <polygon points="100,160 104,168 100,176 96,168" fill={colorConfig.primary} filter={`url(#glow-${entityId})`} />
            </g>
            <circle cx="100" cy="100" r="32" fill={`url(#pulse-${entityId})`} />
            <g filter={`url(#glow-${entityId})`}>
              <polygon points="100,48 136,100 100,118 64,100" fill={colorConfig.coreMid} opacity="0.9" />
              <polygon points="100,48 100,118 64,100" fill={colorConfig.coreLight} opacity="0.8" />
              <polygon points="100,118 136,100 100,152 64,100" fill={colorConfig.coreDark} />
              <polygon points="100,118 100,152 64,100" fill={colorConfig.coreMid} opacity="0.7" />
              <line x1="100" y1="48" x2="100" y2="152" stroke={colorConfig.accent} strokeWidth="1.5" opacity="0.9" />
              <line x1="64" y1="100" x2="136" y2="100" stroke={colorConfig.accent} strokeWidth="1.2" opacity="0.7" />
            </g>
          </g>
        )}

        {/* ONYX: Floating Obsidian Fragments + Violet Singularity */}
        {entityId === "onyx" && (
          <g>
            <circle cx="100" cy="100" r="62" fill="none" stroke="#27272a" strokeWidth="1" strokeDasharray="4 8" opacity="0.6" />
            <circle cx="100" cy="100" r="44" fill="none" stroke={colorConfig.primary} strokeWidth="1.2" strokeDasharray="12 12" opacity="0.4" />
            <circle cx="100" cy="100" r="24" fill="#09090b" stroke={colorConfig.primary} strokeWidth="2" filter={`url(#glow-${entityId})`} />
            <circle cx="100" cy="100" r="16" fill="#000000" />
            <circle cx="100" cy="100" r="8" fill={colorConfig.primary} opacity="0.8" className="animate-pulse" />
            <polygon points="100,32 110,48 102,62 90,46" fill="#18181b" stroke={colorConfig.primary} strokeWidth="1" />
            <polygon points="156,76 168,92 152,106 142,88" fill="#27272a" stroke={colorConfig.primary} strokeWidth="1" />
            <polygon points="144,142 132,158 118,146 128,130" fill="#18181b" stroke={colorConfig.primary} strokeWidth="1" />
            <polygon points="56,146 44,130 58,114 70,130" fill="#27272a" stroke={colorConfig.primary} strokeWidth="1" />
            <polygon points="42,70 54,84 40,98 28,82" fill="#18181b" stroke={colorConfig.primary} strokeWidth="1" />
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

        {/* FLUX: Futuristic Segmented Hexagon + Electric Arcs */}
        {entityId === "flux" && (
          <g>
            <polygon
              points="100,26 162,62 162,138 100,174 38,138 38,62"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="1.5"
              strokeDasharray="16 10"
              opacity="0.6"
            />
            <path d="M100,42 L146,68 L146,100" fill="none" stroke={colorConfig.coreMid} strokeWidth="5" strokeLinecap="round" />
            <path d="M146,112 L146,132 L100,158" fill="none" stroke={colorConfig.coreMid} strokeWidth="5" strokeLinecap="round" />
            <path d="M88,158 L54,132 L54,112" fill="none" stroke={colorConfig.coreMid} strokeWidth="5" strokeLinecap="round" />
            <path d="M54,100 L54,68 L88,42" fill="none" stroke={colorConfig.coreMid} strokeWidth="5" strokeLinecap="round" />
            <polygon
              points="100,64 128,80 128,120 100,136 72,120 72,80"
              fill={`url(#grad-${entityId})`}
              stroke={colorConfig.accent}
              strokeWidth="2"
              filter={`url(#glow-${entityId})`}
            />
            <path d="M100,64 L106,44 L98,34 L104,22" fill="none" stroke={colorConfig.accent} strokeWidth="2" strokeLinecap="round" filter={`url(#glow-${entityId})`} />
            <path d="M128,120 L146,134 L154,148" fill="none" stroke={colorConfig.primary} strokeWidth="1.8" strokeLinecap="round" filter={`url(#glow-${entityId})`} />
            <path d="M72,120 L52,136 L42,148" fill="none" stroke={colorConfig.primary} strokeWidth="1.8" strokeLinecap="round" filter={`url(#glow-${entityId})`} />
          </g>
        )}

        {/* AETHER: Radiant Celestial Crystal + Solar Tori & Rays */}
        {entityId === "aether" && (
          <g>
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
            <circle cx="100" cy="100" r="68" fill="none" stroke={colorConfig.primary} strokeWidth="1.8" strokeDasharray="20 12 8 12" opacity="0.8" filter={`url(#glow-${entityId})`} />
            <circle cx="100" cy="100" r="52" fill="none" stroke={colorConfig.accent} strokeWidth="1.2" strokeDasharray="6 8" opacity="0.7" />
            <polygon
              points="100,44 126,82 144,100 126,118 100,156 74,118 56,100 74,82"
              fill={`url(#grad-${entityId})`}
              stroke={colorConfig.accent}
              strokeWidth="2.5"
              filter={`url(#glow-${entityId})`}
            />
            <polygon points="100,44 100,156 126,100" fill={colorConfig.coreLight} opacity="0.65" />
            <polygon points="100,44 100,156 74,100" fill={colorConfig.coreMid} opacity="0.5" />
            <circle cx="100" cy="100" r="12" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
          </g>
        )}

        {/* VERDANT: Crystalline Flora Core + Orbiting Spore Nodes */}
        {entityId === "verdant" && (
          <g>
            <ellipse
              cx="100"
              cy="100"
              rx="70"
              ry="30"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="1.8"
              strokeDasharray="10 8 16 6"
              opacity="0.75"
              transform="rotate(-40 100 100)"
              filter={`url(#glow-${entityId})`}
            />
            {/* Organic Branching Leaves */}
            <path
              d="M100,48 C120,68 135,85 140,105 C125,100 110,95 100,100 Z"
              fill={colorConfig.coreMid}
              stroke={colorConfig.accent}
              strokeWidth="1.5"
              opacity="0.85"
            />
            <path
              d="M100,48 C80,68 65,85 60,105 C75,100 90,95 100,100 Z"
              fill={colorConfig.coreDark}
              stroke={colorConfig.primary}
              strokeWidth="1.5"
              opacity="0.85"
            />
            <path
              d="M100,152 C120,132 135,115 140,95 C125,100 110,105 100,100 Z"
              fill={colorConfig.coreDark}
              stroke={colorConfig.primary}
              strokeWidth="1.5"
              opacity="0.85"
            />
            <path
              d="M100,152 C80,132 65,115 60,95 C75,100 90,105 100,100 Z"
              fill={colorConfig.coreMid}
              stroke={colorConfig.accent}
              strokeWidth="1.5"
              opacity="0.85"
            />
            {/* Central Bio-Seed Core */}
            <circle cx="100" cy="100" r="18" fill={`url(#grad-${entityId})`} stroke={colorConfig.accent} strokeWidth="2" filter={`url(#glow-${entityId})`} />
            <circle cx="100" cy="100" r="8" fill={colorConfig.accent} className="animate-pulse" />
            {/* Spore satellites */}
            <circle cx="68" cy="62" r="3" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
            <circle cx="132" cy="138" r="3" fill={colorConfig.primary} filter={`url(#glow-${entityId})`} />
            <circle cx="145" cy="68" r="2.5" fill={colorConfig.accent} />
            <circle cx="55" cy="132" r="2.5" fill={colorConfig.primary} />
          </g>
        )}

        {/* INFERNO: Molten Magma Core + Dynamic Flame Flares */}
        {entityId === "inferno" && (
          <g>
            <circle cx="100" cy="100" r="64" fill="none" stroke={colorConfig.primary} strokeWidth="1.5" strokeDasharray="18 12" opacity="0.6" filter={`url(#glow-${entityId})`} />
            {/* Radiating Flame Spikes */}
            <polygon points="100,24 108,52 92,52" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
            <polygon points="100,176 108,148 92,148" fill={colorConfig.primary} filter={`url(#glow-${entityId})`} />
            <polygon points="24,100 52,92 52,108" fill={colorConfig.primary} filter={`url(#glow-${entityId})`} />
            <polygon points="176,100 148,92 148,108" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
            <polygon points="46,46 70,62 62,70" fill={colorConfig.primary} />
            <polygon points="154,154 130,138 138,130" fill={colorConfig.accent} />
            <polygon points="154,46 138,70 130,62" fill={colorConfig.primary} />
            <polygon points="46,154 62,130 70,138" fill={colorConfig.accent} />
            {/* Central Magma Sphere */}
            <circle cx="100" cy="100" r="30" fill={`url(#grad-${entityId})`} stroke={colorConfig.accent} strokeWidth="2.5" filter={`url(#glow-${entityId})`} />
            {/* Convection Heat Distortion Arcs */}
            <path d="M85,90 Q100,75 115,90" fill="none" stroke={colorConfig.accent} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M82,110 Q100,125 118,110" fill="none" stroke={colorConfig.accent} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="100" cy="100" r="10" fill="#fef08a" className="animate-pulse" />
          </g>
        )}

        {/* TITAN: Segmented Granite Monolith + Tectonic Orbitals */}
        {entityId === "titan" && (
          <g>
            <circle cx="100" cy="100" r="66" fill="none" stroke={colorConfig.primary} strokeWidth="2" strokeDasharray="24 16" opacity="0.65" />
            <circle cx="100" cy="100" r="50" fill="none" stroke={colorConfig.coreMid} strokeWidth="1.5" strokeDasharray="10 14" opacity="0.75" />
            {/* Orbiting Tectonic Slabs */}
            <rect x="28" y="92" width="16" height="16" transform="rotate(45 36 100)" fill={colorConfig.coreDark} stroke={colorConfig.primary} strokeWidth="1.5" />
            <rect x="156" y="92" width="16" height="16" transform="rotate(45 164 100)" fill={colorConfig.coreDark} stroke={colorConfig.accent} strokeWidth="1.5" />
            <rect x="92" y="28" width="16" height="16" transform="rotate(45 100 36)" fill={colorConfig.coreMid} stroke={colorConfig.accent} strokeWidth="1.5" />
            <rect x="92" y="156" width="16" height="16" transform="rotate(45 100 164)" fill={colorConfig.coreMid} stroke={colorConfig.primary} strokeWidth="1.5" />
            {/* Central Monolith */}
            <polygon
              points="100,48 132,74 132,126 100,152 68,126 68,74"
              fill={`url(#grad-${entityId})`}
              stroke={colorConfig.accent}
              strokeWidth="2.5"
              filter={`url(#glow-${entityId})`}
            />
            {/* Glowing Runic Seams */}
            <line x1="100" y1="48" x2="100" y2="152" stroke={colorConfig.accent} strokeWidth="2" />
            <line x1="68" y1="100" x2="132" y2="100" stroke={colorConfig.accent} strokeWidth="2" />
            <circle cx="100" cy="100" r="8" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
          </g>
        )}

        {/* FROST: Hexagonal Glacial Prism + Blizzard Needles */}
        {entityId === "frost" && (
          <g>
            <polygon
              points="100,28 162,64 162,136 100,172 38,136 38,64"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="1.5"
              strokeDasharray="12 8"
              opacity="0.65"
              filter={`url(#glow-${entityId})`}
            />
            {/* Orbiting Cryo Needles */}
            <polygon points="100,20 103,42 97,42" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
            <polygon points="100,180 103,158 97,158" fill={colorConfig.primary} filter={`url(#glow-${entityId})`} />
            <polygon points="20,100 42,97 42,103" fill={colorConfig.primary} filter={`url(#glow-${entityId})`} />
            <polygon points="180,100 158,97 158,103" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
            {/* Faceted Rhomboid Diamond Core */}
            <polygon
              points="100,44 140,100 100,156 60,100"
              fill={`url(#grad-${entityId})`}
              stroke={colorConfig.accent}
              strokeWidth="2"
              filter={`url(#glow-${entityId})`}
            />
            {/* Internal Ice Facets */}
            <polygon points="100,44 140,100 100,100" fill={colorConfig.coreLight} opacity="0.75" />
            <polygon points="100,100 140,100 100,156" fill={colorConfig.coreMid} opacity="0.6" />
            <polygon points="100,44 60,100 100,100" fill={colorConfig.coreMid} opacity="0.5" />
            <polygon points="100,100 60,100 100,156" fill={colorConfig.coreDark} opacity="0.8" />
            <circle cx="100" cy="100" r="6" fill="#ffffff" filter={`url(#glow-${entityId})`} />
          </g>
        )}

        {/* VOID: Event Horizon + Gravitational Lensing Distortion */}
        {entityId === "void" && (
          <g>
            <ellipse
              cx="100"
              cy="100"
              rx="76"
              ry="22"
              fill="none"
              stroke={colorConfig.primary}
              strokeWidth="2"
              strokeDasharray="20 10 12 8"
              opacity="0.85"
              transform="rotate(-25 100 100)"
              filter={`url(#glow-${entityId})`}
            />
            <ellipse
              cx="100"
              cy="100"
              rx="74"
              ry="22"
              fill="none"
              stroke={colorConfig.accent}
              strokeWidth="1.5"
              strokeDasharray="14 12"
              opacity="0.7"
              transform="rotate(35 100 100)"
              filter={`url(#glow-${entityId})`}
            />
            {/* Warped Light Shards */}
            <g transform="rotate(65 100 100)">
              <polygon points="100,24 104,36 96,36" fill={colorConfig.accent} filter={`url(#glow-${entityId})`} />
              <polygon points="100,176 104,164 96,164" fill={colorConfig.primary} filter={`url(#glow-${entityId})`} />
            </g>
            {/* Pure Black Event Horizon Core with Ultraviolet Corona */}
            <circle cx="100" cy="100" r="32" fill="none" stroke={colorConfig.primary} strokeWidth="2.5" filter={`url(#glow-${entityId})`} />
            <circle cx="100" cy="100" r="26" fill="#000000" />
            <circle cx="100" cy="100" r="14" fill="#050507" stroke={colorConfig.accent} strokeWidth="1" />
            <circle cx="100" cy="100" r="6" fill={colorConfig.primary} opacity="0.9" className="animate-pulse" />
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
        customization={custom ?? {}}
        size={size}
        showAura={showAura || winner}
      />
    </div>
  );
}
