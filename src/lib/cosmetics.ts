export type CosmeticSlot = "frame" | "badge" | "effect" | "title" | "card";

export interface CardThemeDesign {
  bgStart?: string;
  bgEnd?: string;
  bgAngle?: number;
  bgType?: "linear" | "radial";
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: "solid" | "dashed" | "double";
  borderRadius?: number;
  glowColor?: string;
  glowIntensity?: "none" | "soft" | "medium" | "intense" | "ultra";
  textColor?: string;
  accentColor?: string;
  badgeText?: string;
  badgeBg?: string;
  badgeColor?: string;
  pattern?: "none" | "dots" | "grid" | "diagonal" | "radial";
  description?: string;
}

export interface Cosmetic {
  id: string;
  name: string;
  slot: CosmeticSlot;
  style: string;
  price: number;
  active: boolean;
  iconName?: string;
  cardDesign?: CardThemeDesign;
}

export interface CoinPack {
  id: string;
  name: string;
  coins: number;
  amount: number;
  active: boolean;
}

export interface EconomySettings {
  enabled: boolean;
  cosmetics: Cosmetic[];
  packs: CoinPack[];
}

export interface CosmeticWallet {
  balance: number;
  owned: string[];
  equipped: Partial<Record<CosmeticSlot, string>>;
}

export interface TopupRequest {
  id: string;
  uid: string;
  username: string;
  packId: string;
  packName: string;
  coins: number;
  amount: number;
  sender: string;
  reference: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
  reviewedBy?: string;
  reviewedAt?: number;
}

export const EMPTY_WALLET: CosmeticWallet = { balance: 0, owned: [], equipped: {} };

// Reduced to 2 items
const FRAMES: Cosmetic[] = [
  { id: "frame-sovereign", name: "Sovereign Crest", slot: "frame", style: "gold", price: 500, active: true },
  { id: "frame-cyber-hex", name: "Cyber Hex", slot: "frame", style: "neon", price: 400, active: true },
];

// Reduced to 2 items
const BADGES: Cosmetic[] = [
  { id: "badge-crown", name: "Monarch Crown", slot: "badge", style: "gold", price: 300, active: true, iconName: "Crown" },
  { id: "badge-gem", name: "Royal Diamond", slot: "badge", style: "cyan", price: 400, active: true, iconName: "Gem" },
];

// Reduced to 2 items
const EFFECTS: Cosmetic[] = [
  { id: "effect-gold-halo", name: "Sovereign Halo", slot: "effect", style: "gold", price: 450, active: true },
  { id: "effect-void-smoke", name: "Dark Singularity", slot: "effect", style: "obsidian", price: 550, active: true },
];

// Reduced to 2 items
const TITLES: Cosmetic[] = [
  { id: "title-sovereign", name: "The Sovereign", slot: "title", style: "gold", price: 350, active: true },
  { id: "title-voidwalker", name: "Void Walker", slot: "title", style: "obsidian", price: 400, active: true },
];

export const CARD_PRESET_TEMPLATES: Record<string, CardThemeDesign> = {
  gold: {
    bgStart: "#141108",
    bgEnd: "#2a220e",
    bgAngle: 135,
    bgType: "linear",
    borderColor: "#d4af37",
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 20,
    glowColor: "rgba(212, 175, 55, 0.4)",
    glowIntensity: "medium",
    textColor: "#fef3c7",
    accentColor: "#fbbf24",
    badgeText: "VIP",
    badgeBg: "#d4af37",
    badgeColor: "#000000",
    pattern: "diagonal",
    description: "Deep noir brushed with imperial burnished gold and regal metallic border.",
  },
  cyber: {
    bgStart: "#030f14",
    bgEnd: "#062b33",
    bgAngle: 145,
    bgType: "linear",
    borderColor: "#00f0ff",
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 18,
    glowColor: "rgba(0, 240, 255, 0.5)",
    glowIntensity: "intense",
    textColor: "#cffafe",
    accentColor: "#22d3ee",
    badgeText: "CYBER",
    badgeBg: "#00f0ff",
    badgeColor: "#021217",
    pattern: "grid",
    description: "High-octane neon cyan circuitry with electric edge glow.",
  },
  dragon: {
    bgStart: "#1c0406",
    bgEnd: "#3a090e",
    bgAngle: 135,
    bgType: "linear",
    borderColor: "#ff2244",
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 20,
    glowColor: "rgba(255, 34, 68, 0.45)",
    glowIntensity: "intense",
    textColor: "#ffe4e6",
    accentColor: "#fb7185",
    badgeText: "MYTHIC",
    badgeBg: "#ff2244",
    badgeColor: "#ffffff",
    pattern: "dots",
    description: "Blood-red volcanic molten core forged in the heat of dragon fire.",
  },
  celestial: {
    bgStart: "#0a061c",
    bgEnd: "#1a0f3d",
    bgAngle: 160,
    bgType: "linear",
    borderColor: "#a855f7",
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 22,
    glowColor: "rgba(168, 85, 247, 0.45)",
    glowIntensity: "medium",
    textColor: "#f3e8ff",
    accentColor: "#c084fc",
    badgeText: "VOID",
    badgeBg: "#a855f7",
    badgeColor: "#0f0728",
    pattern: "radial",
    description: "Interstellar deep purple void sprinkled with distant starlight nebulae.",
  },
  emerald: {
    bgStart: "#04140b",
    bgEnd: "#0b2e1a",
    bgAngle: 135,
    bgType: "linear",
    borderColor: "#10b981",
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 20,
    glowColor: "rgba(16, 185, 129, 0.4)",
    glowIntensity: "medium",
    textColor: "#d1fae5",
    accentColor: "#34d399",
    badgeText: "JADE",
    badgeBg: "#10b981",
    badgeColor: "#021a0d",
    pattern: "grid",
    description: "Imperial jade matrix with opulent emerald luminescence.",
  },
  glacial: {
    bgStart: "#07131e",
    bgEnd: "#0e2a3f",
    bgAngle: 140,
    bgType: "linear",
    borderColor: "#38bdf8",
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 20,
    glowColor: "rgba(56, 189, 248, 0.4)",
    glowIntensity: "medium",
    textColor: "#e0f2fe",
    accentColor: "#7dd3fc",
    badgeText: "FROST",
    badgeBg: "#38bdf8",
    badgeColor: "#051624",
    pattern: "dots",
    description: "Sub-zero diamond frost with crystalline blue luminescence.",
  },
  solar: {
    bgStart: "#1a0e03",
    bgEnd: "#3a1f06",
    bgAngle: 130,
    bgType: "linear",
    borderColor: "#f59e0b",
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 20,
    glowColor: "rgba(245, 158, 11, 0.45)",
    glowIntensity: "medium",
    textColor: "#fef3c7",
    accentColor: "#fde68a",
    badgeText: "SOLAR",
    badgeBg: "#f59e0b",
    badgeColor: "#1c0d02",
    pattern: "radial",
    description: "Supercharged solar flare with intense warmth and radiant amber light.",
  },
  obsidian: {
    bgStart: "#09090b",
    bgEnd: "#18181b",
    bgAngle: 180,
    bgType: "linear",
    borderColor: "#52525b",
    borderWidth: 1,
    borderStyle: "solid",
    borderRadius: 20,
    glowColor: "rgba(255, 255, 255, 0.15)",
    glowIntensity: "soft",
    textColor: "#fafafa",
    accentColor: "#a1a1aa",
    badgeText: "STEALTH",
    badgeBg: "#27272a",
    badgeColor: "#ffffff",
    pattern: "none",
    description: "Ultra-clean stealth obsidian matte with pure titanium edge.",
  },
  synthwave: {
    bgStart: "#1c0724",
    bgEnd: "#2e083c",
    bgAngle: 125,
    bgType: "linear",
    borderColor: "#ec4899",
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 20,
    glowColor: "rgba(236, 72, 153, 0.45)",
    glowIntensity: "intense",
    textColor: "#fce7f3",
    accentColor: "#f472b6",
    badgeText: "RETRO",
    badgeBg: "#ec4899",
    badgeColor: "#1e0427",
    pattern: "diagonal",
    description: "Retro-futuristic dusk horizon with electric magenta glow.",
  },
  amethyst: {
    bgStart: "#12061e",
    bgEnd: "#280b43",
    bgAngle: 135,
    bgType: "linear",
    borderColor: "#c084fc",
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 20,
    glowColor: "rgba(192, 132, 252, 0.45)",
    glowIntensity: "medium",
    textColor: "#f3e8ff",
    accentColor: "#e9d5ff",
    badgeText: "ROYAL",
    badgeBg: "#c084fc",
    badgeColor: "#170627",
    pattern: "radial",
    description: "Regal sovereign amethyst with velvet purple depth and diamond shimmer.",
  },
};

// Reduced to 2 items
const CARD_THEMES: Cosmetic[] = [
  { id: "card-gold", name: "Noir & Gold Luxe", slot: "card", style: "card-gold", price: 800, active: true, cardDesign: CARD_PRESET_TEMPLATES.gold },
  { id: "card-cyber", name: "Cyberpunk Matrix", slot: "card", style: "card-cyber", price: 750, active: true, cardDesign: CARD_PRESET_TEMPLATES.cyber },
];

export const DEFAULT_COSMETICS: Cosmetic[] = [...FRAMES, ...BADGES, ...EFFECTS, ...TITLES, ...CARD_THEMES];

export const DEFAULT_ECONOMY: EconomySettings = { enabled: false, cosmetics: DEFAULT_COSMETICS, packs: [] };

export function validPositive(value: number) {
  return Number.isSafeInteger(value) && value > 0 && value <= 10000000;
}

export function getCardThemeStyle(c?: Cosmetic): React.CSSProperties {
  if (!c || c.slot !== "card") return {};
  const d = c.cardDesign;
  if (!d) return {};

  const style: React.CSSProperties = {};

  if (d.bgStart && d.bgEnd) {
    if (d.bgType === "radial") {
      style.background = `radial-gradient(circle at 50% 20%, ${d.bgEnd} 0%, ${d.bgStart} 100%)`;
    } else {
      style.background = `linear-gradient(${d.bgAngle ?? 135}deg, ${d.bgStart} 0%, ${d.bgEnd} 100%)`;
    }
  }

  if (d.borderColor) style.borderColor = d.borderColor;
  if (d.borderWidth) style.borderWidth = `${d.borderWidth}px`;
  if (d.borderStyle) style.borderStyle = d.borderStyle;
  if (d.borderRadius) style.borderRadius = `${d.borderRadius}px`;

  if (d.glowColor && d.glowIntensity && d.glowIntensity !== "none") {
    const spread =
      d.glowIntensity === "soft"
        ? "0 4px 20px -2px"
        : d.glowIntensity === "medium"
        ? "0 8px 30px 2px"
        : d.glowIntensity === "intense"
        ? "0 10px 42px 6px"
        : d.glowIntensity === "ultra"
        ? "0 0 55px 12px"
        : "0 8px 30px 2px";
    style.boxShadow = `${spread} ${d.glowColor}`;
  }

  if (d.textColor) style.color = d.textColor;

  return style;
}

export function normalizeEconomy(raw: unknown): EconomySettings {
  if (!raw || typeof raw !== "object") return DEFAULT_ECONOMY;
  const d = raw as Partial<EconomySettings>;
  const validPacks = Array.isArray(d.packs)
    ? d.packs.filter(
        p => p && typeof p.id === "string" && /^[a-z0-9_-]{1,60}$/.test(p.id) && typeof p.name === "string" && p.name.trim() && validPositive(p.coins) && validPositive(p.amount)
      )
    : [];

  const rawCosmetics = Array.isArray(d.cosmetics) ? d.cosmetics : [];

  // Merge default catalog items with stored overrides
  const mergedDefaults = DEFAULT_COSMETICS.map(base => {
    const custom = rawCosmetics.find(c => c && c.id === base.id);
    if (custom && validPositive(custom.price)) {
      return {
        ...base,
        price: custom.price,
        active: typeof custom.active === "boolean" ? custom.active : base.active,
        ...((custom.cardDesign ?? base.cardDesign) ? { cardDesign: custom.cardDesign ?? base.cardDesign } : {}),
      };
    }
    return base;
  });

  // Preserve admin-created custom cosmetics (such as new custom card themes)
  const customItems = rawCosmetics.filter(
    c =>
      c &&
      typeof c.id === "string" &&
      !DEFAULT_COSMETICS.some(base => base.id === c.id) &&
      typeof c.name === "string" &&
      c.name.trim() &&
      ["frame", "badge", "effect", "title", "card"].includes(c.slot) &&
      validPositive(c.price)
  );

  return { enabled: d.enabled === true, cosmetics: [...mergedDefaults, ...customItems], packs: validPacks };
}

export function purchaseWallet(wallet: CosmeticWallet, item: Cosmetic): CosmeticWallet {
  if (!item.active || !validPositive(item.price)) throw new Error("This cosmetic is not available.");
  if (wallet.owned.includes(item.id)) throw new Error("You already own this cosmetic.");
  if (!Number.isSafeInteger(wallet.balance) || wallet.balance < item.price) throw new Error("You need more Juvora coins.");
  return { ...wallet, balance: wallet.balance - item.price, owned: [...wallet.owned, item.id] };
}

export function creditWallet(wallet: CosmeticWallet, request: Pick<TopupRequest, "status" | "coins">): CosmeticWallet {
  if (request.status !== "pending") throw new Error("This transfer has already been reviewed.");
  if (!validPositive(request.coins) || !Number.isSafeInteger(wallet.balance) || wallet.balance < 0 || !Number.isSafeInteger(wallet.balance + request.coins))
    throw new Error("Invalid coin amount.");
  return { ...wallet, balance: wallet.balance + request.coins };
}

export function equipWallet(wallet: CosmeticWallet, slot: CosmeticSlot, item?: Cosmetic): CosmeticWallet {
  if (item && (item.slot !== slot || !wallet.owned.includes(item.id))) throw new Error("You can only equip a cosmetic you own in its matching slot.");
  const equipped = { ...wallet.equipped };
  if (item) equipped[slot] = item.id;
  else delete equipped[slot];
  return { ...wallet, equipped };
}
