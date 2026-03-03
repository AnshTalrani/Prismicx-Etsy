import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, getIdTokenResult } from "firebase/auth";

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

  const clearTenantId = () => {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem("tenantId");
    } catch {}
  };

  // Subscribe to Firebase auth state
  useEffect(() => {
    if (!auth) {
      setUser(null);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        clearTenantId();
        return;
      }
      const token = await getIdTokenResult(fbUser, true);
      const claims = token.claims as any;
      const mapped: User = {
        id: fbUser.uid,
        email: fbUser.email || "",
        name: fbUser.displayName || (fbUser.email ? fbUser.email.split("@")[0] : "User"),
        role: (claims.role as User["role"]) || "admin",
        organizationId: (claims.organization_id as string) || "",
      };
      setUser(mapped);
    });
    return () => unsub();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      if (!auth) return false;
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const token = await getIdTokenResult(cred.user, true);
      const claims = token.claims as any;
      const mapped: User = {
        id: cred.user.uid,
        email: cred.user.email || email,
        name: cred.user.displayName || email.split("@")[0],
        role: (claims.role as User["role"]) || "admin",
        organizationId: (claims.organization_id as string) || "",
      };
      setUser(mapped);
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    clearTenantId();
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
