import { useEffect, useState } from "react";
import { doc, getDoc, setDoc, onSnapshot, type Firestore } from "firebase/firestore";
import { useApp } from "./app-context";
import {
  DEFAULT_USER_ENTITY_PROFILE,
  ENTITY_DEFINITIONS,
  type CustomizationCategory,
  type EntityId,
  type UserEntityProfile,
} from "./entity";

export async function fetchEntityProfile(db: Firestore, uid: string): Promise<UserEntityProfile> {
  try {
    const snap = await getDoc(doc(db, "entity_profiles", uid));
    if (snap.exists()) {
      const data = snap.data() as Partial<UserEntityProfile>;
      return {
        ...DEFAULT_USER_ENTITY_PROFILE,
        ...data,
        ownedEntityIds: Array.from(new Set([...(data.ownedEntityIds || ["nova"]), "nova"])),
        customizations: {
          ...DEFAULT_USER_ENTITY_PROFILE.customizations,
          ...(data.customizations || {}),
        },
      };
    }
  } catch (err) {
    console.warn("Failed to load entity profile, using fallback defaults:", err);
  }
  return DEFAULT_USER_ENTITY_PROFILE;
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
  const { fb, user } = useApp();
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
          setProfile({
            ...DEFAULT_USER_ENTITY_PROFILE,
            ...remote,
            ownedEntityIds: Array.from(new Set([...(remote.ownedEntityIds || ["nova"]), "nova"])),
            customizations: {
              ...DEFAULT_USER_ENTITY_PROFILE.customizations,
              ...(remote.customizations || {}),
            },
          });
        } else {
          // Initialize new user with default profile
          void setDoc(ref, DEFAULT_USER_ENTITY_PROFILE, { merge: true });
          setProfile(DEFAULT_USER_ENTITY_PROFILE);
        }
        setLoading(false);
      },
      (err) => {
        console.warn("Error reading entity profile snapshot:", err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [fb, user]);

  const equipEntity = async (entityId: EntityId) => {
    if (!profile.ownedEntityIds.includes(entityId)) {
      throw new Error("You do not own this entity yet.");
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
