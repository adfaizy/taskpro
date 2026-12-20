import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  UserCredential,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";
import { auth, db, storage, dbRealtime } from "../lib/firebase";

// Types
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
}

// Auth Context
const AuthContext = createContext<UserProfile | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isInitialized, setIsInitialized] = useState(true);

  // Initialize auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in
        const userRef = doc(db, "users", firebaseUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data() as UserProfile;
          setUserProfile({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            role: userData.role || "user",
            createdAt: userData.createdAt?.toDate() || new Date(),
            lastLogin: new Date(),
            online: userData.online || false,
            lastSeen: userData.lastSeen?.toDate() || null,
          });
        } else {
          // Create new user profile
          const newUser: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            role: "user", // Default role
            createdAt: new Date(),
            lastLogin: new Date(),
            online: false,
            lastSeen: null,
          };

          await setDoc(userRef, newUser);
          setUserProfile(newUser);
        }
      } else {
        // User is signed out
        setUserProfile(null);
      }
      setIsInitialized(false);
    });

    return () => unsub();
  }, []);

  // Online/Offline status using Realtime Database
  useEffect(() => {
    if (!userProfile) return;

    const userStatusRef = ref(dbRealtime, `status/${userProfile.uid}`);
    onValue(userStatusRef, (snap) => {
      if (snap.exists()) {
        setUserProfile((prev) => ({
          ...prev,
          online: snap.val().online === true,
          lastSeen: snap.val().lastSeen ? new Date(snap.val().lastSeen) : null,
        }));
      }
    });

    // Set user as online when window is focused
    const handleFocus = () => {
      setUserProfile((prev) => ({ ...prev, online: true }));
      setDoc(userStatusRef, {
        online: true,
        lastSeen: new Date().toISOString(),
      });
    };

    const handleBlur = () => {
      setUserProfile((prev) => ({ ...prev, online: false }));
      setDoc(userStatusRef, {
        online: false,
        lastSeen: new Date().toISOString(),
      });
    };

    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
    };
  }, [userProfile]);

  // Get current user role
  const getUserRole = (): UserRole => {
    return userProfile?.role || "user";
  };

  // Check if user is admin
  const isAdmin = (): boolean => {
    return userProfile?.role === "admin";
  };

  // Sign in with email and password
  const signIn = async (email: string, password: string): Promise<UserCredential | null> => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      // Trigger re-fetch after sign in
      return result;
    } catch (error) {
      console.error("Sign in error:", error);
      return null;
    }
  };

  // Sign up with email and password
  const signUp = async (email: string, password: string, displayName: string): Promise<UserCredential | null> => {
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email, password);

      // Create user profile
      const userProfile: UserProfile = {
        uid: userCred.user.uid,
        email,
        displayName,
        role: "user",
        createdAt: new Date(),
        lastLogin: new Date(),
        online: false,
        lastSeen: null,
      };

      await setDoc(doc(db, "users", userCred.user.uid), userProfile);
      setUserProfile(userProfile);
      return userCred;
    } catch (error) {
      console.error("Sign up error:", error);
      return null;
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      // Update online status
      if (userProfile) {
        const userStatusRef = ref(dbRealtime, `status/${userProfile.uid}`);
        await setDoc(userStatusRef, {
          online: false,
          lastSeen: new Date().toISOString(),
        });
      }
      setUserProfile(null);
      return true;
    } catch (error) {
      console.error("Sign out error:", error);
      return false;
    }
  };

  // Update user profile
  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!userProfile) return false;

    await updateDoc(doc(db, "users", userProfile.uid), updates);
    setUserProfile((prev) => (prev ? { ...prev, ...updates } : null));
    return true;
  };

  if (isInitialized) {
    return <div>Initializing...</div>;
  }

  return (
    <AuthContext.Provider value={userProfile}>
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