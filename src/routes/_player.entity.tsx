import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ENTITY_DEFINITIONS,
  ENTITY_CATALOG,
  CUSTOMIZATION_CATEGORIES,
  ENTITY_RARITY_THEMES,
  type EntityId,
  type CustomizationCategory,
  type CustomizationItem,
} from "@/lib/entity";
import { useEntity } from "@/lib/entity-store";
import { EntityViewer } from "@/components/game/EntityViewer";
import {
  Sparkles,
  Shield,
  Check,
  Lock,
  Gem,
  Palette,
  Flame,
  Layers,
  Orbit,
  Compass,
  Zap,
  Info,
  Award,
} from "lucide-react";

export const Route = createFileRoute("/_player/entity")({
  component: EntityStudioPage,
  head: () => ({
    meta: [
      { title: "ENTITY Studio | Juvora Esports" },
      {
        name: "description",
        content: "Customise your non-human digital Entity identity in Juvora with crystalline cores, skins, orbital accessories, and auras.",
      },
      { property: "og:title", content: "ENTITY Studio | Juvora Esports" },
      {
        property: "og:description",
        content: "Customise your non-human digital Entity identity in Juvora with crystalline cores, skins, orbital accessories, and auras.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const ALL_ENTITY_IDS: EntityId[] = [
  "nova",
  "onyx",
  "flux",
  "aether",
  "verdant",
  "inferno",
  "titan",
  "frost",
  "void",
];

const CATEGORY_ICONS: Record<CustomizationCategory, typeof Gem> = {
  core: Gem,
  skins: Palette,
  aura: Flame,
  patterns: Layers,
  accessories: Orbit,
  backgrounds: Compass,
  effects: Zap,
};

function EntityStudioPage() {
  const { profile, loading, activeDef, activeEquipped, equipEntity, equipItem } = useEntity();
  const [selectedEntityId, setSelectedEntityId] = useState<EntityId>("nova");
  const [selectedCategory, setSelectedCategory] = useState<CustomizationCategory>("core");
  const [applying, setApplying] = useState(false);

  const currentEntityId = selectedEntityId || profile.activeEntityId;
  const currentDef = ENTITY_DEFINITIONS[currentEntityId] || ENTITY_DEFINITIONS.nova;
  const currentEquipped = profile.customizations[currentEntityId] || profile.customizations.nova;
  const isEntityOwned = profile.ownedEntityIds.includes(currentEntityId);
  const isActiveEntity = profile.activeEntityId === currentEntityId;
  const rarityTheme = ENTITY_RARITY_THEMES[currentDef.rarity];

  const categoryItems = ENTITY_CATALOG.filter(
    (item) =>
      item.category === selectedCategory &&
      (item.entityId === currentEntityId || item.entityId === "universal")
  );

  const getEquippedItemId = (category: CustomizationCategory): string => {
    switch (category) {
      case "core":
        return currentEquipped.coreId;
      case "skins":
        return currentEquipped.skinId;
      case "aura":
        return currentEquipped.auraId;
      case "patterns":
        return currentEquipped.patternId;
      case "accessories":
        return currentEquipped.accessoryId;
      case "backgrounds":
        return currentEquipped.backgroundId;
      case "effects":
        return currentEquipped.effectId;
    }
  };

  const equippedItemId = getEquippedItemId(selectedCategory);

  const handleEquipEntity = async (entityId: EntityId) => {
    try {
      setApplying(true);
      await equipEntity(entityId);
    } catch (err) {
      console.error(err);
    } finally {
      setApplying(false);
    }
  };

  const handleEquipItem = async (item: CustomizationItem) => {
    try {
      setApplying(true);
      await equipItem(currentEntityId, selectedCategory, item.id);
    } catch (err) {
      console.error(err);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full border-2 border-purple-500 border-t-transparent animate-spin mb-4" />
        <p className="text-zinc-400 font-mono text-sm uppercase tracking-wider">Accessing Entity Quantum Conduit...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-28 pt-4 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-zinc-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold uppercase tracking-wider bg-purple-950/80 border border-purple-500/40 text-purple-400">
              Identity Matrix
            </span>
            <span className="text-xs text-zinc-400 font-mono">9 Entity Collection</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            JUVORA <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">ENTITY</span>
          </h1>
          <p className="text-sm text-zinc-400 max-w-xl">
            Your non-human digital entity. Unlock collectible entities through combat missions and academic achievements.
          </p>
        </div>

        {/* Active Entity Pill */}
        <div className="flex items-center gap-3 bg-zinc-900/90 border border-zinc-800 rounded-xl p-3 px-4 shadow-lg self-start sm:self-auto">
          <EntityViewer entityId={profile.activeEntityId} size="sm" showAura={false} />
          <div>
            <div className="text-[11px] font-mono uppercase text-zinc-400 tracking-wider">Equipped Entity</div>
            <div className="text-sm font-bold text-white flex items-center gap-1.5">
              {activeDef.name}
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Entity Stage & Visualizer */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="relative rounded-2xl bg-gradient-to-b from-zinc-900/90 to-zinc-950 border border-zinc-800 p-6 flex flex-col items-center justify-center overflow-hidden shadow-2xl min-h-[420px]">
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)",
                backgroundSize: "24px 24px",
              }}
            />

            {/* Rarity & Status Tags */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${rarityTheme.badgeBg} ${rarityTheme.badgeBorder} ${rarityTheme.badgeText}`}
              >
                {rarityTheme.label}
              </span>

              {isActiveEntity ? (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/80 border border-emerald-500/50 text-emerald-400">
                  <Check className="w-3.5 h-3.5" /> Equipped
                </span>
              ) : isEntityOwned ? (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-zinc-800/80 border border-zinc-700 text-zinc-300">
                  Owned
                </span>
              ) : (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-950/80 border border-rose-500/50 text-rose-400">
                  <Lock className="w-3.5 h-3.5" /> Locked
                </span>
              )}
            </div>

            {/* Central 3D Entity Vector Model */}
            <div className="my-8 py-4">
              <EntityViewer
                entityId={currentEntityId}
                customization={currentEquipped}
                size="hero"
              />
            </div>

            {/* Entity Name & Identity */}
            <div className="text-center z-20 w-full mt-2">
              <h2 className="text-2xl font-black tracking-wide text-white uppercase">{currentDef.name}</h2>
              <p className="text-xs font-mono uppercase text-purple-400 tracking-wider mb-2">{currentDef.title}</p>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto mb-4">{currentDef.description}</p>

              {/* Equip Entity CTA */}
              {!isActiveEntity && isEntityOwned && (
                <button
                  onClick={() => handleEquipEntity(currentEntityId)}
                  disabled={applying}
                  className="w-full max-w-xs mx-auto py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/30 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {applying ? "Connecting Conduit..." : `Equip ${currentDef.name}`}
                </button>
              )}

              {/* Unlock Requirement Card */}
              {!isEntityOwned && currentDef.unlockRequirement && (
                <div className="text-left bg-zinc-900/90 border border-zinc-800 rounded-xl p-3.5 max-w-sm mx-auto shadow-inner">
                  <div className="flex items-center gap-2 mb-1">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-semibold text-white uppercase tracking-wider">
                      {currentDef.unlockRequirement.badge}
                    </span>
                    <span className="ml-auto text-[10px] font-mono text-zinc-400 uppercase">
                      Mission
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300">
                    {currentDef.unlockRequirement.description}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Lore & Visual Personality */}
          <div className="rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-zinc-400 mb-1.5">
              <Info className="w-3.5 h-3.5 text-purple-400" /> Visual Personality
            </div>
            <p className="text-xs text-zinc-300 font-medium mb-2">{currentDef.visualIdentity}</p>
            <p className="text-xs text-zinc-400 leading-relaxed italic border-t border-zinc-800/80 pt-2">
              "{currentDef.lore}"
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: 9-Entity Selector & Customisation Studio */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Section 1: 9-Entity Collection Grid */}
          <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Orbit className="w-4 h-4 text-purple-400" /> Collectible Entity Registry
              </h3>
              <span className="text-[11px] text-zinc-400 font-mono">
                {profile.ownedEntityIds.length} / {ALL_ENTITY_IDS.length} Unlocked
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {ALL_ENTITY_IDS.map((eId) => {
                const itemDef = ENTITY_DEFINITIONS[eId];
                const owned = profile.ownedEntityIds.includes(eId);
                const active = profile.activeEntityId === eId;
                const isSelected = currentEntityId === eId;

                return (
                  <button
                    key={eId}
                    onClick={() => setSelectedEntityId(eId)}
                    className={`relative rounded-xl p-2.5 flex flex-col items-center text-center transition-all ${
                      isSelected
                        ? "bg-purple-950/50 border-2 border-purple-500 shadow-lg shadow-purple-500/20"
                        : "bg-zinc-950/60 border border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    <EntityViewer entityId={eId} size="sm" showAura={false} className="mb-1" />
                    <span className="text-xs font-bold text-white uppercase truncate w-full">
                      {itemDef.name}
                    </span>
                    <span className="text-[9px] text-zinc-400 uppercase font-mono">
                      {itemDef.rarity}
                    </span>

                    <div className="mt-1.5">
                      {active ? (
                        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" /> Active
                        </span>
                      ) : owned ? (
                        <span className="text-[10px] text-zinc-400">Owned</span>
                      ) : (
                        <span className="text-[10px] text-zinc-400 flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5 text-zinc-400" /> Locked
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Customisation Categories Bar */}
          <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-purple-400" /> Customisation Categories
            </h3>

            {/* Scrollable Category Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {CUSTOMIZATION_CATEGORIES.map((cat) => {
                const IconComponent = CATEGORY_ICONS[cat.id];
                const isCatActive = selectedCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                      isCatActive
                        ? "bg-purple-600 text-white font-semibold shadow-md shadow-purple-600/30"
                        : "bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 border border-zinc-700/60"
                    }`}
                  >
                    <IconComponent className="w-3.5 h-3.5" />
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* Category Description */}
            <p className="text-xs text-zinc-400 mt-2">
              {CUSTOMIZATION_CATEGORIES.find((c) => c.id === selectedCategory)?.description}
            </p>

            {/* Catalog Item Grid */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {categoryItems.map((item) => {
                const isEquipped = equippedItemId === item.id;
                const isItemOwned = profile.ownedItemIds.includes(item.id) || item.isDefault;
                const itemRarityTheme = ENTITY_RARITY_THEMES[item.rarity];

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl p-3.5 border transition-all flex flex-col justify-between ${
                      isEquipped
                        ? "bg-purple-950/30 border-purple-500/70 shadow-md shadow-purple-500/10"
                        : "bg-zinc-950/70 border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    <div>
                      {/* Top Item Header */}
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${itemRarityTheme.badgeBg} ${itemRarityTheme.badgeBorder} ${itemRarityTheme.badgeText}`}
                        >
                          {itemRarityTheme.label}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: item.accentColor }}
                          />
                        </div>
                      </div>

                      {/* Item Name & Details */}
                      <h4 className="text-sm font-bold text-white mb-1">{item.name}</h4>
                      <p className="text-xs text-zinc-400 line-clamp-2 mb-3">{item.description}</p>
                    </div>

                    {/* Bottom CTA & State */}
                    <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                      {isEquipped ? (
                        <span className="text-xs font-semibold text-purple-400 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Equipped
                        </span>
                      ) : isItemOwned ? (
                        <button
                          onClick={() => handleEquipItem(item)}
                          disabled={applying || !isEntityOwned}
                          className="px-3 py-1 rounded-lg bg-zinc-800 hover:bg-purple-600 text-white text-xs font-medium transition-colors disabled:opacity-40"
                        >
                          Equip
                        </button>
                      ) : (
                        <span className="text-xs text-zinc-400 flex items-center gap-1 font-mono">
                          <Lock className="w-3 h-3 text-zinc-400" /> Unlockable
                        </span>
                      )}

                      <span className="text-[10px] font-mono text-zinc-400 uppercase">
                        {item.entityId === "universal" ? "Universal" : item.entityId}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
