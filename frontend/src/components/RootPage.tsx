import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import Home from "@/pages/Home";
import Landing from "@/pages/Landing";

// "/" is the one public-or-private address: the profile wizard when signed in, the landing page otherwise.
export default function RootPage() {
  const { user, isLoading } = useAuth();
  const { t } = useI18n();
  if (isLoading || user === undefined) {
    return <div role="status" className="flex min-h-svh items-center justify-center bg-white text-sm text-[#6b6b6b]" data-testid="auth-session-loading">{t("loading")}</div>;
  }
  return user ? <Home /> : <Landing />;
}
