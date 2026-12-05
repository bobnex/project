export type EntityRarity = "common" | "rare" | "epic" | "legendary";

export interface RarityTheme {
  label: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  glow: string;
  accent: string;
}

export const ENTITY_RARITY_THEMES: Record<EntityRarity, RarityTheme> = {
  common: {
    label: "Common",
    badgeBg: "bg-zinc-800/80",
    badgeBorder: "border-zinc-700",
    badgeText: "text-zinc-300",
    glow: "shadow-zinc-500/20",
    accent: "#a1a1aa",
  },
  rare: {
    label: "Rare",
    badgeBg: "bg-cyan-950/80",
    badgeBorder: "border-cyan-500/60",
    badgeText: "text-cyan-400",
    glow: "shadow-cyan-500/30",
    accent: "#06b6d4",
  },
  epic: {
    label: "Epic",
    badgeBg: "bg-purple-950/80",
    badgeBorder: "border-purple-500/60",
    badgeText: "text-purple-400",
    glow: "shadow-purple-500/40",
    accent: "#a855f7",
  },
  legendary: {
    label: "Legendary",
    badgeBg: "bg-amber-950/80",
    badgeBorder: "border-amber-500/60",
    badgeText: "text-amber-400",
    glow: "shadow-amber-500/50",
    accent: "#f59e0b",
  },
};

export type EntityId =
  | "nova"
  | "onyx"
  | "flux"
  | "aether"
  | "verdant"
  | "inferno"
  | "titan"
  | "frost"
  | "void";

export interface EntityUnlockRequirement {
  badge: string;
  title: string;
  description: string;
  targetCount: number;
}

export interface EntityDefinition {
  id: EntityId;
  name: string;
  title: string;
  description: string;
  rarity: EntityRarity;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  defaultSkinId: string;
  defaultCoreId: string;
  defaultAuraId: string;
  defaultPatternId: string;
  defaultAccessoryId: string;
  defaultBackgroundId: string;
  defaultEffectId: string;
  lore: string;
  visualIdentity: string;
  unlockRequirement?: EntityUnlockRequirement;
}

export const ENTITY_DEFINITIONS: Record<EntityId, EntityDefinition> = {
  nova: {
    id: "nova",
    name: "NOVA",
    title: "The Cosmic Entity",
    description: "A floating crystalline energy core flanked by luminous orbital rings and cosmic stardust fragments.",
    rarity: "common",
    primaryColor: "#c084fc",
    secondaryColor: "#7c3aed",
    glowColor: "rgba(168, 85, 247, 0.45)",
    defaultSkinId: "skin_nova_default",
    defaultCoreId: "core_nova_prism",
    defaultAuraId: "aura_nova_nebula",
    defaultPatternId: "pat_nova_astral",
    defaultAccessoryId: "acc_nova_orbital",
    defaultBackgroundId: "bg_void_chamber",
    defaultEffectId: "fx_nova_stardust",
    lore: "Forged in the stellar nurseries of the outer quadrant. Nova channels harmonic resonance across dimensions.",
    visualIdentity: "Intelligent, mysterious and powerful",
  },
  onyx: {
    id: "onyx",
    name: "ONYX",
    title: "The Shadow Entity",
    description: "A dark obsidian geometric monolith hovering over a gravitational singularity, veined with glowing violet fractures.",
    rarity: "rare",
    primaryColor: "#a78bfa",
    secondaryColor: "#18181b",
    glowColor: "rgba(139, 92, 246, 0.4)",
    defaultSkinId: "skin_onyx_default",
    defaultCoreId: "core_onyx_shard",
    defaultAuraId: "aura_onyx_void",
    defaultPatternId: "pat_onyx_fractures",
    defaultAccessoryId: "acc_onyx_shards",
    defaultBackgroundId: "bg_abyss_altar",
    defaultEffectId: "fx_onyx_smoke",
    lore: "Harvested from the event horizon of dead stars. It absorbs radiant light, leaving cold atmospheric distortions in its wake.",
    visualIdentity: "Mysterious, disciplined and resilient",
    unlockRequirement: {
      badge: "Unstoppable",
      title: "Win Streak",
      description: "Achieve a 5-win streak or reach 10 total battle victories.",
      targetCount: 5,
    },
  },
  flux: {
    id: "flux",
    name: "FLUX",
    title: "The Energy Entity",
    description: "A floating hexagonal electromagnetic nexus connected by shifting plasma conduits and high-frequency discharge arcs.",
    rarity: "epic",
    primaryColor: "#38bdf8",
    secondaryColor: "#0284c7",
    glowColor: "rgba(6, 182, 212, 0.5)",
    defaultSkinId: "skin_flux_default",
    defaultCoreId: "core_flux_hex",
    defaultAuraId: "aura_flux_tachyon",
    defaultPatternId: "pat_flux_circuits",
    defaultAccessoryId: "acc_flux_pylons",
    defaultBackgroundId: "bg_cyber_matrix",
    defaultEffectId: "fx_flux_lightning",
    lore: "An unstable synthesis of synthetic intellect and pure electricity. Flux processes thousands of tactical calculations per cycle.",
    visualIdentity: "Fast, unpredictable and energetic",
    unlockRequirement: {
      badge: "Overclocked",
      title: "Veteran Combatant",
      description: "Reach Player Level 10 or participate in 25 battles.",
      targetCount: 10,
    },
  },
  aether: {
    id: "aether",
    name: "AETHER",
    title: "The Radiant Entity",
    description: "A celestial gold hyper-crystal encased in rotating solar tori that refracts continuous beams of warm celestial light.",
    rarity: "legendary",
    primaryColor: "#fbbf24",
    secondaryColor: "#f59e0b",
    glowColor: "rgba(245, 158, 11, 0.55)",
    defaultSkinId: "skin_aether_default",
    defaultCoreId: "core_aether_sol",
    defaultAuraId: "aura_aether_corona",
    defaultPatternId: "pat_aether_glyphs",
    defaultAccessoryId: "acc_aether_halo",
    defaultBackgroundId: "bg_celestial_hall",
    defaultEffectId: "fx_aether_flares",
    lore: "A relic preserved by the primordial architects of Juvora. Its presence projects sovereign authority across competitive arenas.",
    visualIdentity: "Elegant, prestigious and powerful",
    unlockRequirement: {
      badge: "Ascendant",
      title: "Champion's Glory",
      description: "Accumulate 50 total battle victories or win a Tournament Cup.",
      targetCount: 50,
    },
  },
  verdant: {
    id: "verdant",
    name: "VERDANT",
    title: "The Nature Entity",
    description: "A suspended crystalline flora seed-pod crowned with organic branching vines and bioluminescent spore motes.",
    rarity: "rare",
    primaryColor: "#10b981",
    secondaryColor: "#065f46",
    glowColor: "rgba(16, 185, 129, 0.45)",
    defaultSkinId: "skin_verdant_default",
    defaultCoreId: "core_verdant_seed",
    defaultAuraId: "aura_verdant_spores",
    defaultPatternId: "pat_verdant_vines",
    defaultAccessoryId: "acc_verdant_wreath",
    defaultBackgroundId: "bg_void_chamber",
    defaultEffectId: "fx_nova_stardust",
    lore: "Grown inside subterranean nutrient aquifers untouched by civilization, Verdant adapts dynamically to rival strategies.",
    visualIdentity: "Harmonic, adaptive and persistent",
    unlockRequirement: {
      badge: "Subject Specialist",
      title: "Academic Mastery",
      description: "Win 10 battles in a single subject or complete 10 CBT mock examinations.",
      targetCount: 10,
    },
  },
  inferno: {
    id: "inferno",
    name: "INFERNO",
    title: "The Fire Entity",
    description: "A supercharged molten magma reactor enveloped by violent thermal convection loops and volcanic solar flares.",
    rarity: "epic",
    primaryColor: "#ef4444",
    secondaryColor: "#b91c1c",
    glowColor: "rgba(239, 68, 68, 0.55)",
    defaultSkinId: "skin_inferno_default",
    defaultCoreId: "core_inferno_magma",
    defaultAuraId: "aura_inferno_blaze",
    defaultPatternId: "pat_inferno_cracks",
    defaultAccessoryId: "acc_inferno_corona",
    defaultBackgroundId: "bg_abyss_altar",
    defaultEffectId: "fx_onyx_smoke",
    lore: "Ignited from the radioactive mantle of fractured exoplanets. It burns through questions with relentless aggressive momentum.",
    visualIdentity: "Aggressive, radiant and unyielding",
    unlockRequirement: {
      badge: "Dominator",
      title: "Master Duelist",
      description: "Achieve a 10-win streak or reach 30 total battle wins.",
      targetCount: 10,
    },
  },
  titan: {
    id: "titan",
    name: "TITAN",
    title: "The Earth Entity",
    description: "Hovering monolithic granite slabs carved with glowing runic seams, bound by dual orbiting tectonic rings.",
    rarity: "rare",
    primaryColor: "#d97706",
    secondaryColor: "#78350f",
    glowColor: "rgba(217, 119, 6, 0.45)",
    defaultSkinId: "skin_titan_default",
    defaultCoreId: "core_titan_slab",
    defaultAuraId: "aura_titan_dust",
    defaultPatternId: "pat_titan_runes",
    defaultAccessoryId: "acc_titan_plates",
    defaultBackgroundId: "bg_void_chamber",
    defaultEffectId: "fx_nova_stardust",
    lore: "Assembled from primordial bedrock and seismic pressure. Titan stands immovable against high-stress quiz countdowns.",
    visualIdentity: "Indomitable, stalwart and grounded",
    unlockRequirement: {
      badge: "Iron Discipline",
      title: "Endurance Veteran",
      description: "Maintain a 7-day activity streak or play 50 total matches.",
      targetCount: 7,
    },
  },
  frost: {
    id: "frost",
    name: "FROST",
    title: "The Ice Entity",
    description: "A faceted glacial diamond suspended inside dual interlocking frost halos with orbiting cryo-shard needles.",
    rarity: "rare",
    primaryColor: "#38bdf8",
    secondaryColor: "#1e40af",
    glowColor: "rgba(56, 189, 248, 0.5)",
    defaultSkinId: "skin_frost_default",
    defaultCoreId: "core_frost_crystal",
    defaultAuraId: "aura_frost_mist",
    defaultPatternId: "pat_frost_lattices",
    defaultAccessoryId: "acc_frost_halo",
    defaultBackgroundId: "bg_cyber_matrix",
    defaultEffectId: "fx_flux_lightning",
    lore: "Condensed from cryogenic absolute-zero nebulas. Frost freezes opposition tempo through surgical analytical accuracy.",
    visualIdentity: "Crystalline, precise and tranquil",
    unlockRequirement: {
      badge: "Perfectionist",
      title: "Flawless Execution",
      description: "Attain a 100% CBT score or score 15 academic battle victories.",
      targetCount: 100,
    },
  },
  void: {
    id: "void",
    name: "VOID",
    title: "The Abyssal Entity",
    description: "A true gravitational event horizon warping surrounding photons through deep ultraviolet accretion rings.",
    rarity: "legendary",
    primaryColor: "#a855f7",
    secondaryColor: "#09090b",
    glowColor: "rgba(168, 85, 247, 0.6)",
    defaultSkinId: "skin_void_default",
    defaultCoreId: "core_void_singularity",
    defaultAuraId: "aura_void_abyss",
    defaultPatternId: "pat_void_warp",
    defaultAccessoryId: "acc_void_event_horizon",
    defaultBackgroundId: "bg_abyss_altar",
    defaultEffectId: "fx_onyx_smoke",
    lore: "The silence between dimensions. Void consumes opponent mistakes, converting knowledge into absolute gravitational pull.",
    visualIdentity: "Infinite, sovereign and enigmatic",
    unlockRequirement: {
      badge: "Century Fighter",
      title: "Void Dominance",
      description: "Complete 100 total battles or achieve first place in a Tournament Cup.",
      targetCount: 100,
    },
  },
};

export type CustomizationCategory =
  | "core"
  | "skins"
  | "aura"
  | "patterns"
  | "accessories"
  | "backgrounds"
  | "effects";

export interface CustomizationCategoryMeta {
  id: CustomizationCategory;
  name: string;
  iconName: string;
  description: string;
}

export const CUSTOMIZATION_CATEGORIES: CustomizationCategoryMeta[] = [
  { id: "core", name: "Core", iconName: "Gem", description: "Geometry and shape of the central core" },
  { id: "skins", name: "Skins", iconName: "Palette", description: "Material, refraction, and color grading" },
  { id: "aura", name: "Aura", iconName: "Flame", description: "Surrounding energy field and chromatic glow" },
  { id: "patterns", name: "Patterns", iconName: "Layers", description: "Surface runes and geometric conduits" },
  { id: "accessories", name: "Accessories", iconName: "Orbit", description: "Orbital rings, shields, and satellite shards" },
  { id: "backgrounds", name: "Backgrounds", iconName: "Compass", description: "Chamber environment and lighting stage" },
  { id: "effects", name: "Effects", iconName: "Zap", description: "Dynamic particle streams and plasma bursts" },
];

export interface CustomizationItem {
  id: string;
  entityId: EntityId | "universal";
  category: CustomizationCategory;
  name: string;
  rarity: EntityRarity;
  description: string;
  accentColor: string;
  isDefault?: boolean;
}

export const ENTITY_CATALOG: CustomizationItem[] = [
  // CORES
  { id: "core_nova_prism", entityId: "nova", category: "core", name: "Astral Prism", rarity: "common", description: "Faceted octahedral crystal with pulsing core", accentColor: "#c084fc", isDefault: true },
  { id: "core_nova_hypercube", entityId: "nova", category: "core", name: "Hypercube Node", rarity: "rare", description: "Four-dimensional geometric crystal core", accentColor: "#a855f7" },
  { id: "core_onyx_shard", entityId: "onyx", category: "core", name: "Obsidian Spire", rarity: "rare", description: "Asymmetric dark matter cluster with void fractures", accentColor: "#8b5cf6", isDefault: true },
  { id: "core_onyx_monolith", entityId: "onyx", category: "core", name: "Void Monolith", rarity: "epic", description: "Monolithic pillar radiating gravitational pulls", accentColor: "#6d28d9" },
  { id: "core_flux_hex", entityId: "flux", category: "core", name: "Hex Reactor", rarity: "epic", description: "Concentric hexagonal ionization chamber", accentColor: "#38bdf8", isDefault: true },
  { id: "core_flux_torus", entityId: "flux", category: "core", name: "Plasma Torus", rarity: "legendary", description: "Supercharged plasma containment loop", accentColor: "#06b6d4" },
  { id: "core_aether_sol", entityId: "aether", category: "core", name: "Sun Core", rarity: "legendary", description: "Pulsing solar flare core radiating sacred light", accentColor: "#fbbf24", isDefault: true },
  { id: "core_verdant_seed", entityId: "verdant", category: "core", name: "Flora Seed", rarity: "rare", description: "Bioluminescent seed core shielded by organic emerald leaves", accentColor: "#10b981", isDefault: true },
  { id: "core_inferno_magma", entityId: "inferno", category: "core", name: "Magma Forge", rarity: "epic", description: "Pulsing plasma orb encased in molten convection currents", accentColor: "#ef4444", isDefault: true },
  { id: "core_titan_slab", entityId: "titan", category: "core", name: "Runic Monolith", rarity: "rare", description: "Heavy granite monolith carved with glowing volcanic veins", accentColor: "#d97706", isDefault: true },
  { id: "core_frost_crystal", entityId: "frost", category: "core", name: "Cryo Prism", rarity: "rare", description: "Surgical multifaceted glacial crystal refracting arctic rays", accentColor: "#38bdf8", isDefault: true },
  { id: "core_void_singularity", entityId: "void", category: "core", name: "Dark Singularity", rarity: "legendary", description: "Pure black event horizon surrounded by gravitational lensing", accentColor: "#a855f7", isDefault: true },

  // SKINS
  { id: "skin_nova_default", entityId: "nova", category: "skins", name: "Violet Nebula", rarity: "common", description: "Standard cosmic purple and deep indigo crystal", accentColor: "#c084fc", isDefault: true },
  { id: "skin_nova_chroma", entityId: "nova", category: "skins", name: "Chroma Vapor", rarity: "rare", description: "Iridescent pink-violet refractive surface", accentColor: "#e879f9" },
  { id: "skin_onyx_default", entityId: "onyx", category: "skins", name: "Charcoal Obsidian", rarity: "rare", description: "Matte black volcanic glass with violet edges", accentColor: "#18181b", isDefault: true },
  { id: "skin_onyx_bloodline", entityId: "onyx", category: "skins", name: "Abyssal Crimson", rarity: "epic", description: "Deep midnight obsidian with blazing crimson veins", accentColor: "#ef4444" },
  { id: "skin_flux_default", entityId: "flux", category: "skins", name: "Electric Cyan", rarity: "epic", description: "Polished cobalt alloy with glowing neon cyan traces", accentColor: "#38bdf8", isDefault: true },
  { id: "skin_flux_overclock", entityId: "flux", category: "skins", name: "Thermal Overclock", rarity: "epic", description: "Overheated copper and electric emerald wiring", accentColor: "#10b981" },
  { id: "skin_aether_default", entityId: "aether", category: "skins", name: "Sovereign Gold", rarity: "legendary", description: "Refined 24K celestial aurum with amber light channels", accentColor: "#f59e0b", isDefault: true },
  { id: "skin_verdant_default", entityId: "verdant", category: "skins", name: "Emerald Glade", rarity: "rare", description: "Deep emerald and forest jade resin", accentColor: "#10b981", isDefault: true },
  { id: "skin_inferno_default", entityId: "inferno", category: "skins", name: "Volcanic Pyre", rarity: "epic", description: "Molten obsidian crust flowing with liquid amber", accentColor: "#ef4444", isDefault: true },
  { id: "skin_titan_default", entityId: "titan", category: "skins", name: "Basalt Carapace", rarity: "rare", description: "Weathered earthen basalt edged with golden seams", accentColor: "#d97706", isDefault: true },
  { id: "skin_frost_default", entityId: "frost", category: "skins", name: "Glacial Permafrost", rarity: "rare", description: "Ultra-dense polar ice reflecting cold cyan light", accentColor: "#38bdf8", isDefault: true },
  { id: "skin_void_default", entityId: "void", category: "skins", name: "Abyssal Horizon", rarity: "legendary", description: "Zero-albedo surface rimmed with radiant violet photon bends", accentColor: "#a855f7", isDefault: true },

  // AURAS
  { id: "aura_nova_nebula", entityId: "universal", category: "aura", name: "Cosmic Nebula", rarity: "common", description: "Subtle pulsing violet haze with ambient star dust", accentColor: "#a855f7", isDefault: true },
  { id: "aura_onyx_void", entityId: "universal", category: "aura", name: "Gravitational Veil", rarity: "rare", description: "Dark atmospheric mist that swallows perimeter light", accentColor: "#4c1d95", isDefault: true },
  { id: "aura_flux_tachyon", entityId: "universal", category: "aura", name: "Tachyon Field", rarity: "epic", description: "High-frequency electromagnetic perimeter distortion", accentColor: "#06b6d4", isDefault: true },
  { id: "aura_aether_corona", entityId: "universal", category: "aura", name: "Solar Corona", rarity: "legendary", description: "Warm volumetric sunbeams cascading outward", accentColor: "#fbbf24", isDefault: true },
  { id: "aura_verdant_spores", entityId: "universal", category: "aura", name: "Spore Mist", rarity: "rare", description: "Luminescent green particulate field with gentle drift", accentColor: "#10b981", isDefault: true },
  { id: "aura_inferno_blaze", entityId: "universal", category: "aura", name: "Thermal Blaze", rarity: "epic", description: "Rippling heat shimmer with rising fire embers", accentColor: "#ef4444", isDefault: true },
  { id: "aura_titan_dust", entityId: "universal", category: "aura", name: "Tectonic Shimmer", rarity: "rare", description: "Grounded amber dust cloud vibrating with seismic energy", accentColor: "#d97706", isDefault: true },
  { id: "aura_frost_mist", entityId: "universal", category: "aura", name: "Cryo Vapor", rarity: "rare", description: "Sub-zero frost vapor clinging to perimeter contours", accentColor: "#38bdf8", isDefault: true },
  { id: "aura_void_abyss", entityId: "universal", category: "aura", name: "Gravitational Lensing", rarity: "legendary", description: "Curved optical distortion dragging in ambient light", accentColor: "#a855f7", isDefault: true },

  // PATTERNS
  { id: "pat_nova_astral", entityId: "universal", category: "patterns", name: "Constellation Grid", rarity: "common", description: "Delicate geometric nodal star lines across surfaces", accentColor: "#c084fc", isDefault: true },
  { id: "pat_onyx_fractures", entityId: "universal", category: "patterns", name: "Void Fractures", rarity: "rare", description: "Jagged energy fault lines glowing from within", accentColor: "#8b5cf6", isDefault: true },
  { id: "pat_flux_circuits", entityId: "universal", category: "patterns", name: "Micro-Logic Traces", rarity: "epic", description: "Rapid pulsating bus-lines along outer facets", accentColor: "#38bdf8", isDefault: true },
  { id: "pat_aether_glyphs", entityId: "universal", category: "patterns", name: "Prismatic Glyphs", rarity: "legendary", description: "Ancient astronomical sigils orbiting the core", accentColor: "#fbbf24", isDefault: true },
  { id: "pat_verdant_vines", entityId: "universal", category: "patterns", name: "Biolithic Conduits", rarity: "rare", description: "Organic capillary lines circulating green vital fluid", accentColor: "#10b981", isDefault: true },
  { id: "pat_inferno_cracks", entityId: "universal", category: "patterns", name: "Magma Fissures", rarity: "epic", description: "Blazing thermal cracks pulsing at 1200 degrees", accentColor: "#ef4444", isDefault: true },
  { id: "pat_titan_runes", entityId: "universal", category: "patterns", name: "Seismic Inscriptions", rarity: "rare", description: "Ancient architectural inscriptions humming with weight", accentColor: "#d97706", isDefault: true },
  { id: "pat_frost_lattices", entityId: "universal", category: "patterns", name: "Hexagonal Lattice", rarity: "rare", description: "Symmetrical ice crystal matrix reflecting cold light", accentColor: "#38bdf8", isDefault: true },
  { id: "pat_void_warp", entityId: "universal", category: "patterns", name: "Wormhole Topology", rarity: "legendary", description: "Hyperspace coordinate lines wrapped around the singularity", accentColor: "#a855f7", isDefault: true },

  // ACCESSORIES
  { id: "acc_nova_orbital", entityId: "nova", category: "accessories", name: "Dual Orbital Rings", rarity: "common", description: "Two interlocking luminous rings tilted at 35 degrees", accentColor: "#c084fc", isDefault: true },
  { id: "acc_onyx_shards", entityId: "onyx", category: "accessories", name: "Floating Shards", rarity: "rare", description: "Six sharp obsidian satellite plates hovering in formation", accentColor: "#a78bfa", isDefault: true },
  { id: "acc_flux_pylons", entityId: "flux", category: "accessories", name: "Ion Pylons", rarity: "epic", description: "Three rotating conductive pylons shooting plasma arcs", accentColor: "#38bdf8", isDefault: true },
  { id: "acc_aether_halo", entityId: "aether", category: "accessories", name: "Ascendant Halo", rarity: "legendary", description: "Concentric golden solar discs crowned with floating prisms", accentColor: "#f59e0b", isDefault: true },
  { id: "acc_verdant_wreath", entityId: "verdant", category: "accessories", name: "Botanical Wreath", rarity: "rare", description: "Floating emerald leaf-shards spiraling in gentle orbit", accentColor: "#10b981", isDefault: true },
  { id: "acc_inferno_corona", entityId: "inferno", category: "accessories", name: "Solar Corona", rarity: "epic", description: "Rotating ring of erupting thermal spikes and solar arcs", accentColor: "#ef4444", isDefault: true },
  { id: "acc_titan_plates", entityId: "titan", category: "accessories", name: "Tectonic Discs", rarity: "rare", description: "Counter-rotating earthen shield rings protecting the monolith", accentColor: "#d97706", isDefault: true },
  { id: "acc_frost_halo", entityId: "frost", category: "accessories", name: "Glacial Halo", rarity: "rare", description: "Precision-cut frozen needles revolving in silent formation", accentColor: "#38bdf8", isDefault: true },
  { id: "acc_void_event_horizon", entityId: "void", category: "accessories", name: "Singularity Collar", rarity: "legendary", description: "Dual bent-light rings showcasing strong gravitational lensing", accentColor: "#a855f7", isDefault: true },

  // BACKGROUNDS
  { id: "bg_void_chamber", entityId: "universal", category: "backgrounds", name: "Void Chamber", rarity: "common", description: "Deep obsidian platform with subtle starry gradient", accentColor: "#18181b", isDefault: true },
  { id: "bg_abyss_altar", entityId: "universal", category: "backgrounds", name: "Abyss Altar", rarity: "rare", description: "Monolithic pedestal enveloped in dark gravity mist", accentColor: "#2e1065" },
  { id: "bg_cyber_matrix", entityId: "universal", category: "backgrounds", name: "Tachyon Matrix", rarity: "epic", description: "Cyan perspective wireframe floor with data pulses", accentColor: "#083344" },
  { id: "bg_celestial_hall", entityId: "universal", category: "backgrounds", name: "Celestial Sanctum", rarity: "legendary", description: "Gilded temple architecture drenched in warm golden rays", accentColor: "#451a03" },

  // EFFECTS
  { id: "fx_nova_stardust", entityId: "universal", category: "effects", name: "Stardust Swarm", rarity: "common", description: "Floating purple and cyan luminescent micro-particles", accentColor: "#c084fc", isDefault: true },
  { id: "fx_onyx_smoke", entityId: "universal", category: "effects", name: "Void Embers", rarity: "rare", description: "Rising dark smoke wisps and purple heat distortion", accentColor: "#8b5cf6" },
  { id: "fx_flux_lightning", entityId: "universal", category: "effects", name: "Electric Discharges", rarity: "epic", description: "Intermittent arcs jumping between rings and core", accentColor: "#38bdf8" },
  { id: "fx_aether_flares", entityId: "universal", category: "effects", name: "Solar Light Rays", rarity: "legendary", description: "Sweeping volumetric light flares refracting continuously", accentColor: "#fbbf24" },
];

export interface EntityEquippedState {
  coreId: string;
  skinId: string;
  auraId: string;
  patternId: string;
  accessoryId: string;
  backgroundId: string;
  effectId: string;
}

export interface UserEntityProfile {
  activeEntityId: EntityId;
  ownedEntityIds: EntityId[];
  customizations: Record<EntityId, EntityEquippedState>;
  ownedItemIds: string[];
  updatedAt: number;
}

export const DEFAULT_USER_ENTITY_PROFILE: UserEntityProfile = {
  activeEntityId: "nova",
  ownedEntityIds: ["nova"],
  customizations: {
    nova: {
      coreId: "core_nova_prism",
      skinId: "skin_nova_default",
      auraId: "aura_nova_nebula",
      patternId: "pat_nova_astral",
      accessoryId: "acc_nova_orbital",
      backgroundId: "bg_void_chamber",
      effectId: "fx_nova_stardust",
    },
    onyx: {
      coreId: "core_onyx_shard",
      skinId: "skin_onyx_default",
      auraId: "aura_onyx_void",
      patternId: "pat_onyx_fractures",
      accessoryId: "acc_onyx_shards",
      backgroundId: "bg_abyss_altar",
      effectId: "fx_onyx_smoke",
    },
    flux: {
      coreId: "core_flux_hex",
      skinId: "skin_flux_default",
      auraId: "aura_flux_tachyon",
      patternId: "pat_flux_circuits",
      accessoryId: "acc_flux_pylons",
      backgroundId: "bg_cyber_matrix",
      effectId: "fx_flux_lightning",
    },
    aether: {
      coreId: "core_aether_sol",
      skinId: "skin_aether_default",
      auraId: "aura_aether_corona",
      patternId: "pat_aether_glyphs",
      accessoryId: "acc_aether_halo",
      backgroundId: "bg_celestial_hall",
      effectId: "fx_aether_flares",
    },
    verdant: {
      coreId: "core_verdant_seed",
      skinId: "skin_verdant_default",
      auraId: "aura_verdant_spores",
      patternId: "pat_verdant_vines",
      accessoryId: "acc_verdant_wreath",
      backgroundId: "bg_void_chamber",
      effectId: "fx_nova_stardust",
    },
    inferno: {
      coreId: "core_inferno_magma",
      skinId: "skin_inferno_default",
      auraId: "aura_inferno_blaze",
      patternId: "pat_inferno_cracks",
      accessoryId: "acc_inferno_corona",
      backgroundId: "bg_abyss_altar",
      effectId: "fx_onyx_smoke",
    },
    titan: {
      coreId: "core_titan_slab",
      skinId: "skin_titan_default",
      auraId: "aura_titan_dust",
      patternId: "pat_titan_runes",
      accessoryId: "acc_titan_plates",
      backgroundId: "bg_void_chamber",
      effectId: "fx_nova_stardust",
    },
    frost: {
      coreId: "core_frost_crystal",
      skinId: "skin_frost_default",
      auraId: "aura_frost_mist",
      patternId: "pat_frost_lattices",
      accessoryId: "acc_frost_halo",
      backgroundId: "bg_cyber_matrix",
      effectId: "fx_flux_lightning",
    },
    void: {
      coreId: "core_void_singularity",
      skinId: "skin_void_default",
      auraId: "aura_void_abyss",
      patternId: "pat_void_warp",
      accessoryId: "acc_void_event_horizon",
      backgroundId: "bg_abyss_altar",
      effectId: "fx_onyx_smoke",
    },
  },
  ownedItemIds: [
    "core_nova_prism",
    "skin_nova_default",
    "aura_nova_nebula",
    "pat_nova_astral",
    "acc_nova_orbital",
    "bg_void_chamber",
    "fx_nova_stardust",
  ],
  updatedAt: Date.now(),
};
