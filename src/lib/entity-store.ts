import { useEffect, useState } from "react";
import { doc, getDoc, setDoc, onSnapshot, type Firestore } from "firebase/firestore";
import { useApp, type Profile } from "./app-context";
import {
  DEFAULT_USER_ENTITY_PROFILE,
  ENTITY_DEFINITIONS,
  type CustomizationCategory,
  type EntityId,
  type UserEntityProfile,
} from "./entity";

export function checkEntityUnlockedByMissions(
  entityId: EntityId,
  playerProfile?: Partial<Profile> | null
): boolean {
  if (entityId === "nova") return true;
  if (!playerProfile) return false;

  const battles = playerProfile.battles ?? 0;
  const wins = playerProfile.wins ?? 0;
  const streak = Math.max(playerProfile.streak ?? 0, playerProfile.bestStreak ?? 0);
  const level = playerProfile.level ?? 1;
  const cbtCompleted = playerProfile.cbtCompleted ?? 0;
  const cbtBestScore = playerProfile.cbtBestScore ?? 0;
  const activityStreak = Math.max(playerProfile.activityStreak ?? 0, playerProfile.loginStreak ?? 0);
  const tournamentsWon = playerProfile.tournamentsWon ?? 0;
  const subjectWins = playerProfile.subjectWins ?? {};
  const maxSubjectWins = Object.values(subjectWins).reduce((max, w) => Math.max(max, w), 0);

  switch (entityId) {
    case "onyx":
      return streak >= 5 || wins >= 10;
    case "flux":
      return level >= 10 || battles >= 25;
    case "aether":
      return wins >= 50 || tournamentsWon >= 1;
    case "verdant":
      return maxSubjectWins >= 10 || cbtCompleted >= 10;
    case "inferno":
      return streak >= 10 || wins >= 30;
    case "titan":
      return activityStreak >= 7 || battles >= 50;
    case "frost":
      return cbtBestScore >= 100 || (playerProfile.academicWins ?? 0) >= 15;
    case "void":
      return battles >= 100 || tournamentsWon >= 1;
    default:
      return false;
  }
}

export function computeOwnedEntities(
  persistedOwned: EntityId[] = ["nova"],
  playerProfile?: Partial<Profile> | null
): EntityId[] {
  const set = new Set<EntityId>(persistedOwned.length ? persistedOwned : ["nova"]);
  set.add("nova");

  const allIds: EntityId[] = [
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

  for (const id of allIds) {
    if (checkEntityUnlockedByMissions(id, playerProfile)) {
      set.add(id);
    }
  }

  return Array.from(set);
}

export async function fetchEntityProfile(
  db: Firestore,
  uid: string,
  playerProfile?: Partial<Profile> | null
): Promise<UserEntityProfile> {
  try {
    const snap = await getDoc(doc(db, "entity_profiles", uid));
    if (snap.exists()) {
      const data = snap.data() as Partial<UserEntityProfile>;
      const mergedOwned = computeOwnedEntities(data.ownedEntityIds || ["nova"], playerProfile);
      return {
        ...DEFAULT_USER_ENTITY_PROFILE,
        ...data,
        ownedEntityIds: mergedOwned,
        customizations: {
          ...DEFAULT_USER_ENTITY_PROFILE.customizations,
          ...(data.customizations || {}),
        },
      };
    }
  } catch (err) {
    console.warn("Failed to load entity profile, using fallback defaults:", err);
  }
  return {
    ...DEFAULT_USER_ENTITY_PROFILE,
    ownedEntityIds: computeOwnedEntities(["nova"], playerProfile),
  };
}

export async function saveEntityProfile(
  db: Firestore,
  uid: string,
  profile: UserEntityProfile
): Promise<void> {
  const cleanProfile: UserEntityProfile = {
    ...profile,
    updatedAt: Date.now(),
  };
  await setDoc(doc(db, "entity_profiles", uid), cleanProfile, { merge: true });
}

export function useEntity() {
  const { fb, user, profile: playerProfile } = useApp();
  const [profile, setProfile] = useState<UserEntityProfile>(DEFAULT_USER_ENTITY_PROFILE);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!fb || !user) {
      setLoading(false);
      return;
    }

    const ref = doc(fb.db, "entity_profiles", user.uid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const remote = snap.data() as Partial<UserEntityProfile>;
          const calculatedOwned = computeOwnedEntities(remote.ownedEntityIds || ["nova"], playerProfile);
          setProfile({
            ...DEFAULT_USER_ENTITY_PROFILE,
            ...remote,
            ownedEntityIds: calculatedOwned,
            customizations: {
              ...DEFAULT_USER_ENTITY_PROFILE.customizations,
              ...(remote.customizations || {}),
            },
          });
        } else {
          const initial = {
            ...DEFAULT_USER_ENTITY_PROFILE,
            ownedEntityIds: computeOwnedEntities(["nova"], playerProfile),
          };
          void setDoc(ref, initial, { merge: true });
          setProfile(initial);
        }
        setLoading(false);
      },
      (err) => {
        console.warn("Error reading entity profile snapshot:", err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [fb, user, playerProfile]);

  const equipEntity = async (entityId: EntityId) => {
    if (!profile.ownedEntityIds.includes(entityId)) {
      throw new Error("You do not own this entity yet. Complete its mission to unlock it.");
    }
    const next: UserEntityProfile = {
      ...profile,
      activeEntityId: entityId,
    };
    setProfile(next);
    if (fb && user) {
      await saveEntityProfile(fb.db, user.uid, next);
    }
  };

  const equipItem = async (
    entityId: EntityId,
    category: CustomizationCategory,
    itemId: string
  ) => {
    const keyMap: Record<CustomizationCategory, string> = {
      core: "coreId",
      skins: "skinId",
      aura: "auraId",
      patterns: "patternId",
      accessories: "accessoryId",
      backgrounds: "backgroundId",
      effects: "effectId",
    };
    const key = keyMap[category];
    const currentCustom = profile.customizations[entityId] || DEFAULT_USER_ENTITY_PROFILE.customizations[entityId];

    const next: UserEntityProfile = {
      ...profile,
      customizations: {
        ...profile.customizations,
        [entityId]: {
          ...currentCustom,
          [key]: itemId,
        },
      },
    };
    setProfile(next);
    if (fb && user) {
      await saveEntityProfile(fb.db, user.uid, next);
    }
  };

  const activeDef = ENTITY_DEFINITIONS[profile.activeEntityId] || ENTITY_DEFINITIONS.nova;
  const activeEquipped = profile.customizations[profile.activeEntityId] || DEFAULT_USER_ENTITY_PROFILE.customizations.nova;

  return {
    profile,
    loading,
    activeDef,
    activeEquipped,
    equipEntity,
    equipItem,
  };
}
