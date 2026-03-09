import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, getIdTokenResult } from "firebase/auth";

const AUTH_TIMEOUT_MS = 15000;

const withTimeout = async <T,>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

interface User {
  id: string;
  email: string;
  name: string;
  role: "owner" | "admin" | "manager" | "agent";
  organizationId: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  // Subscribe to Firebase auth state
  useEffect(() => {
    if (!auth) {
      setUser(null);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        return;
      }
      const token = await withTimeout(
        getIdTokenResult(fbUser, false),
        AUTH_TIMEOUT_MS,
        "Timed out while reading auth token"
      );
      const claims = isRecord(token.claims) ? token.claims : {};
      const roleRaw = claims.role;
      const role = roleRaw === "owner" || roleRaw === "admin" || roleRaw === "manager" || roleRaw === "agent" ? roleRaw : undefined;
      const orgRaw = claims.organization_id;
      const organizationId = typeof orgRaw === "string" ? orgRaw : "";
      const mapped: User = {
        id: fbUser.uid,
        email: fbUser.email || "",
        name: fbUser.displayName || (fbUser.email ? fbUser.email.split("@")[0] : "User"),
        role: role || "admin",
        organizationId,
      };
      setUser(mapped);
    });
    return () => unsub();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      if (!auth) return false;
      const cred = await withTimeout(
        signInWithEmailAndPassword(auth, email, password),
        AUTH_TIMEOUT_MS,
        "Timed out while signing in"
      );
      const token = await withTimeout(
        getIdTokenResult(cred.user, false),
        AUTH_TIMEOUT_MS,
        "Timed out while loading auth claims"
      );
      const claims = isRecord(token.claims) ? token.claims : {};
      const roleRaw = claims.role;
      const role = roleRaw === "owner" || roleRaw === "admin" || roleRaw === "manager" || roleRaw === "agent" ? roleRaw : undefined;
      const orgRaw = claims.organization_id;
      const organizationId = typeof orgRaw === "string" ? orgRaw : "";
      const mapped: User = {
        id: cred.user.uid,
        email: cred.user.email || email,
        name: cred.user.displayName || email.split("@")[0],
        role: role || "admin",
        organizationId,
      };
      setUser(mapped);
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    if (!auth) return;
    signOut(auth).catch(() => {});
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
