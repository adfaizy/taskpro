import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  updateProfile as updateAuthProfile,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { ref, onValue, set, onDisconnect, serverTimestamp } from "firebase/database";
import { auth, db, dbRealtime, isFirebaseConfigured } from "../lib/firebase";

export type UserRole = "admin" | "user";

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
  createdAt: Date;
  lastLogin: Date;
  online: boolean;
  lastSeen: Date | null;
  suspended?: boolean;
}

interface AuthContextValue {
  userProfile: UserProfile | null;
  loading: boolean;
  configured: boolean;
  isAdmin: () => boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const NOT_CONFIGURED =
  "Firebase is not configured. Copy .env.example to .env and fill in your Firebase project settings.";

const toDate = (value: any): Date | null => {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  // Track the signed-in Firebase user and load their profile from Firestore.
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (!firebaseUser) {
          setUserProfile(null);
          return;
        }
        const userRef = doc(db, "users", firebaseUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const data = userSnap.data();
          setUserProfile({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: data.displayName ?? firebaseUser.displayName,
            role: data.role === "admin" ? "admin" : "user",
            createdAt: toDate(data.createdAt) ?? new Date(),
            lastLogin: new Date(),
            online: true,
            lastSeen: toDate(data.lastSeen),
            suspended: Boolean(data.suspended),
          });
        } else {
          const newUser: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            role: "user",
            createdAt: new Date(),
            lastLogin: new Date(),
            online: true,
            lastSeen: null,
          };
          await setDoc(userRef, newUser);
          setUserProfile(newUser);
        }
      } catch (error) {
        console.error("Error loading user profile:", error);
        setUserProfile(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // Online/offline presence in the Realtime Database.
  const uid = userProfile?.uid;
  useEffect(() => {
    if (!isFirebaseConfigured || !uid) return;

    const statusRef = ref(dbRealtime, `status/${uid}`);
    const connectedRef = ref(dbRealtime, ".info/connected");

    const unsub = onValue(connectedRef, (snap) => {
      if (snap.val() !== true) return;
      onDisconnect(statusRef)
        .set({ online: false, lastSeen: serverTimestamp() })
        .then(() => set(statusRef, { online: true, lastSeen: serverTimestamp() }))
        .catch((error) => console.error("Presence error:", error));
    });

    return () => unsub();
  }, [uid]);

  const isAdmin = useCallback(() => userProfile?.role === "admin", [userProfile]);

  const requireConfig = () => {
    if (!isFirebaseConfigured) throw new Error(NOT_CONFIGURED);
  };

  const signIn = async (email: string, password: string) => {
    requireConfig();
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    requireConfig();
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) await updateAuthProfile(cred.user, { displayName });

    const profile: UserProfile = {
      uid: cred.user.uid,
      email,
      displayName: displayName || null,
      role: "user",
      createdAt: new Date(),
      lastLogin: new Date(),
      online: true,
      lastSeen: null,
    };
    await setDoc(doc(db, "users", cred.user.uid), profile);
    setUserProfile(profile);
  };

  const signOut = async () => {
    if (!isFirebaseConfigured) return;
    if (uid) {
      await set(ref(dbRealtime, `status/${uid}`), { online: false, lastSeen: serverTimestamp() }).catch(
        () => undefined
      );
    }
    await firebaseSignOut(auth);
    setUserProfile(null);
  };

  const resetPassword = async (email: string) => {
    requireConfig();
    await sendPasswordResetEmail(auth, email);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!userProfile) return;
    await updateDoc(doc(db, "users", userProfile.uid), updates);
    setUserProfile((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  return (
    <AuthContext.Provider
      value={{
        userProfile,
        loading,
        configured: isFirebaseConfigured,
        isAdmin,
        signIn,
        signUp,
        signOut,
        resetPassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
