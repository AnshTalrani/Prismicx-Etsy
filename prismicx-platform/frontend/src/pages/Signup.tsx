import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Building2, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PrismicxLogo from "@/components/PrismicxLogo";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { auth } from "@/lib/firebase";
import { FirebaseError } from "firebase/app";
import { createUserWithEmailAndPassword, getIdToken } from "firebase/auth";
import { API_BASE_URL } from "@/lib/api";

const firebaseAuthErrorMessage = (err: FirebaseError): string => {
  switch (err.code) {
    case "auth/email-already-in-use":
      return "Email already in use.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password is too weak. Please use at least 6 characters.";
    default:
      return "Signup failed. Please try again.";
  }
};

const Signup = () => {
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!auth) {
      setError(t("auth.firebaseNotConfigured"));
      setIsLoading(false);
      return;
    }

    try {
      // 1) Create Firebase user
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // 2) Get ID token
      const idToken = await getIdToken(cred.user, true);
      // 3) Call backend to provision tenant + Chatwoot and set custom claims
      const res = await fetch(`${API_BASE_URL}/tenants/provision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, name: companyName }),
      });
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        const hint =
          "Provisioning failed. Your account was created, but setup didn't complete. Please log in, or contact support if this persists.";
        throw new Error(t ? `${hint}` : hint);
      }
      // 4) Proceed to onboarding
      navigate("/onboarding");
    } catch (err) {
      if (err instanceof FirebaseError) {
        setError(firebaseAuthErrorMessage(err));
      } else if (err instanceof Error) {
        setError(err.message || t("auth.signupFailed"));
      } else {
        setError(t("auth.signupFailed"));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-background">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Language Switcher */}
        <div className="flex justify-end mb-4">
          <LanguageSwitcher variant="page" />
        </div>

        <div className="mb-8 flex justify-center">
          <PrismicxLogo size="lg" />
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-foreground">{t("auth.createAccount")}</h2>
          <p className="text-muted-foreground mt-2">
            {t("auth.startJourney")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="companyName">{t("auth.companyName")}</Label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                id="companyName"
                type="text"
                placeholder={t("auth.companyPlaceholder")}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="pl-10 h-12"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">{t("auth.email")}</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder={t("auth.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-12"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 h-12"
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-destructive text-sm text-center"
            >
              {error}
            </motion.p>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 prismicx-button-gradient text-base"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {t("auth.creatingAccount")}
              </div>
            ) : (
              <span className="flex items-center gap-2">
                {t("auth.getStarted")} <ArrowRight className="h-4 w-4" />
              </span>
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          {t("auth.alreadyHaveAccount")}{" "}
          <Link to="/login" className="text-primary hover:underline font-medium">
            {t("auth.signInLink")}
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
