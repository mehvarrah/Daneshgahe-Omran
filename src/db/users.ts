import { and, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users, userState, type CloudUserRow } from './schema.ts';

export interface CloudUserProfilePatch {
  displayName?: string | null;
  avatarUrl?: string | null;
  preferredLang?: string | null;
  preferredTheme?: string | null;
  activeFacultyId?: string | null;
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  defaults?: { displayName?: string | null; avatarUrl?: string | null }
): Promise<CloudUserRow> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const cleanDisplayName = defaults?.displayName?.trim() || null;
    const cleanAvatarUrl = defaults?.avatarUrl?.trim() || null;
    const result = await db
      .insert(users)
      .values({
        uid,
        email: cleanEmail,
        displayName: cleanDisplayName,
        avatarUrl: cleanAvatarUrl,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: cleanEmail,
          updatedAt: new Date(),
        },
      })
      .returning();

    const row = result[0];
    if (!row) {
      throw new Error('User upsert returned no row');
    }
    // Populate initial displayName / avatarUrl if the stored record has none yet
    if (
      (row.displayName === null && cleanDisplayName) ||
      (row.avatarUrl === null && cleanAvatarUrl)
    ) {
      const updated = await db
        .update(users)
        .set({
          displayName: row.displayName ?? cleanDisplayName,
          avatarUrl: row.avatarUrl ?? cleanAvatarUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, row.id))
        .returning();
      return updated[0] ?? row;
    }
    return row;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateUserProfile(
  uid: string,
  email: string,
  patch: CloudUserProfilePatch
): Promise<CloudUserRow> {
  try {
    const user = await getOrCreateUser(uid, email);
    const updateSet: {
      displayName?: string | null;
      avatarUrl?: string | null;
      preferredLang?: string | null;
      preferredTheme?: string | null;
      activeFacultyId?: string | null;
      updatedAt: Date;
    } = { updatedAt: new Date() };

    if (patch.displayName !== undefined) {
      updateSet.displayName = patch.displayName ? patch.displayName.trim().slice(0, 80) : null;
    }
    if (patch.avatarUrl !== undefined) {
      updateSet.avatarUrl = patch.avatarUrl ? patch.avatarUrl.trim() : null;
    }
    if (patch.preferredLang !== undefined) {
      updateSet.preferredLang = patch.preferredLang;
    }
    if (patch.preferredTheme !== undefined) {
      updateSet.preferredTheme = patch.preferredTheme;
    }
    if (patch.activeFacultyId !== undefined) {
      updateSet.activeFacultyId = patch.activeFacultyId;
    }

    const updated = await db
      .update(users)
      .set(updateSet)
      .where(eq(users.id, user.id))
      .returning();

    return updated[0] ?? user;
  } catch (error) {
    console.error('Database user profile update failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getUserStateMap(
  uid: string
): Promise<Record<string, { payload: unknown; updatedAt: string }>> {
  try {
    const rows = await db
      .select({
        stateKey: userState.stateKey,
        payload: userState.payload,
        updatedAt: userState.updatedAt,
      })
      .from(userState)
      .innerJoin(users, eq(userState.userId, users.id))
      .where(eq(users.uid, uid));

    const map: Record<string, { payload: unknown; updatedAt: string }> = {};
    for (const row of rows) {
      map[row.stateKey] = {
        payload: row.payload,
        updatedAt: row.updatedAt.toISOString(),
      };
    }
    return map;
  } catch (error) {
    console.error('Database user state read failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function upsertUserState(
  uid: string,
  email: string,
  stateKey: string,
  payload: unknown
): Promise<{ stateKey: string; updatedAt: string }> {
  try {
    const user = await getOrCreateUser(uid, email);
    const now = new Date();
    const result = await db
      .insert(userState)
      .values({
        userId: user.id,
        stateKey,
        payload,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [userState.userId, userState.stateKey],
        set: {
          payload,
          updatedAt: now,
        },
      })
      .returning({
        stateKey: userState.stateKey,
        updatedAt: userState.updatedAt,
      });

    const row = result[0];
    return {
      stateKey: row?.stateKey ?? stateKey,
      updatedAt: (row?.updatedAt ?? now).toISOString(),
    };
  } catch (error) {
    console.error('Database user state upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function bulkUpsertUserState(
  uid: string,
  email: string,
  entries: Array<{ stateKey: string; payload: unknown }>
): Promise<{ savedCount: number; updatedAt: string }> {
  if (entries.length === 0) {
    return { savedCount: 0, updatedAt: new Date().toISOString() };
  }
  try {
    const user = await getOrCreateUser(uid, email);
    const now = new Date();
    await db.transaction(async (tx) => {
      for (const entry of entries) {
        await tx
          .insert(userState)
          .values({
            userId: user.id,
            stateKey: entry.stateKey,
            payload: entry.payload,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [userState.userId, userState.stateKey],
            set: {
              payload: entry.payload,
              updatedAt: now,
            },
          });
      }
    });
    return { savedCount: entries.length, updatedAt: now.toISOString() };
  } catch (error) {
    console.error('Database bulk user state upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function deleteUserStateKey(uid: string, stateKey: string): Promise<boolean> {
  try {
    const found = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    const user = found[0];
    if (!user) return false;

    const deleted = await db
      .delete(userState)
      .where(and(eq(userState.userId, user.id), eq(userState.stateKey, stateKey)))
      .returning({ id: userState.id });

    return deleted.length > 0;
  } catch (error) {
    console.error('Database user state delete failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
