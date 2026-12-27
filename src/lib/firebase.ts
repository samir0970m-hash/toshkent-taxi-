import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  clampPlayerAge,
  normalizePlayerName,
  validateCharacterType,
  validatePlayerName,
  type CharacterGender,
} from '../game/profileRules';

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export interface PlayerProfileDoc {
  userId: string;
  googleEmail: string;
  playerName: string;
  characterType: CharacterGender;
  age?: number;
  saveDataJson?: string;
  photoURL?: string;
  createdAt: Timestamp | string | null;
  lastLogin: Timestamp | string | null;
  updatedAt: Timestamp | string | null;
}

export const CLOUD_SAVE_MAX_BYTES = 24000;

export async function signInWithGoogle(): Promise<User> {
  const res = await signInWithPopup(auth, googleProvider);
  return res.user;
}

export async function logoutGoogle(): Promise<void> {
  await signOut(auth);
}

export async function fetchPlayerProfile(userId: string): Promise<PlayerProfileDoc | null> {
  const path = `users/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return null;
    const data = snap.data() as PlayerProfileDoc;
    return {
      userId: data.userId,
      googleEmail: data.googleEmail,
      playerName: data.playerName,
      characterType: validateCharacterType(data.characterType),
      age: typeof data.age === 'number' ? clampPlayerAge(data.age) : undefined,
      saveDataJson:
        typeof data.saveDataJson === 'string' && data.saveDataJson.length <= CLOUD_SAVE_MAX_BYTES
          ? data.saveDataJson
          : undefined,
      photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
      createdAt: data.createdAt ?? null,
      lastLogin: data.lastLogin ?? null,
      updatedAt: data.updatedAt ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveNewPlayerProfile(
  user: User,
  rawName: string,
  characterType: CharacterGender,
  age?: number,
  saveDataJson?: string,
): Promise<PlayerProfileDoc> {
  const check = validatePlayerName(rawName);
  if (!check.ok) {
    throw new Error(check.reason ?? 'Ism noto‘g‘ri kiritilgan');
  }
  const cleanName = normalizePlayerName(rawName);
  const safeGender = validateCharacterType(characterType);
  const safeAge = clampPlayerAge(age ?? 18);
  const safePhoto =
    typeof user.photoURL === 'string' && user.photoURL.length <= 512
      ? user.photoURL
      : '';
  const path = `users/${user.uid}`;
  const payload: Record<string, unknown> = {
    userId: user.uid,
    googleEmail: (user.email ?? '').slice(0, 254),
    playerName: cleanName,
    characterType: safeGender,
    age: safeAge,
    photoURL: safePhoto,
    createdAt: serverTimestamp(),
    lastLogin: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (typeof saveDataJson === 'string' && saveDataJson.length <= CLOUD_SAVE_MAX_BYTES) {
    payload.saveDataJson = saveDataJson;
  }

  try {
    await setDoc(doc(db, 'users', user.uid), payload);
    return {
      userId: user.uid,
      googleEmail: (user.email ?? '').slice(0, 254),
      playerName: cleanName,
      characterType: safeGender,
      age: safeAge,
      saveDataJson: typeof payload.saveDataJson === 'string' ? payload.saveDataJson : undefined,
      photoURL: safePhoto,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function touchPlayerLastLogin(userId: string): Promise<void> {
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      lastLogin: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updatePlayerProfileFields(
  userId: string,
  updates: {
    playerName?: string;
    characterType?: CharacterGender;
    age?: number;
    saveDataJson?: string;
  },
): Promise<{
  playerName?: string;
  characterType?: CharacterGender;
  age?: number;
  saveDataJson?: string;
}> {
  const path = `users/${userId}`;
  const patch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  const result: {
    playerName?: string;
    characterType?: CharacterGender;
    age?: number;
    saveDataJson?: string;
  } = {};

  if (typeof updates.playerName === 'string') {
    const check = validatePlayerName(updates.playerName);
    if (!check.ok) {
      throw new Error(check.reason ?? 'Ism noto‘g‘ri kiritilgan');
    }
    const clean = normalizePlayerName(updates.playerName);
    patch.playerName = clean;
    result.playerName = clean;
  }

  if (updates.characterType) {
    const safeGender = validateCharacterType(updates.characterType);
    patch.characterType = safeGender;
    result.characterType = safeGender;
  }

  if (typeof updates.age === 'number') {
    const safeAge = clampPlayerAge(updates.age);
    patch.age = safeAge;
    result.age = safeAge;
  }

  if (typeof updates.saveDataJson === 'string' && updates.saveDataJson.length <= CLOUD_SAVE_MAX_BYTES) {
    patch.saveDataJson = updates.saveDataJson;
    result.saveDataJson = updates.saveDataJson;
  }

  try {
    await updateDoc(doc(db, 'users', userId), patch);
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncGameSaveToCloud(userId: string, saveData: unknown): Promise<boolean> {
  const json = JSON.stringify(saveData);
  if (json.length > CLOUD_SAVE_MAX_BYTES) return false;
  try {
    await updateDoc(doc(db, 'users', userId), {
      saveDataJson: json,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}
