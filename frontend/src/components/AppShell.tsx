import { Link, useLocation } from "react-router-dom";
import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import LanguageSelect from "@/components/LanguageSelect";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { pillOutline } from "@/lib/pill";

const navItems = [
  { to: "/dashboard", labelKey: "dashboard", testId: "nav-dashboard-link" },
  { to: "/", labelKey: "profile", testId: "nav-profile-wizard-link" },
  { to: "/investments", labelKey: "investmentsPage", testId: "nav-investments-link" },
  { to: "/insurance", labelKey: "insurance", testId: "nav-insurance-plans-link" },
];

export default function AppShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const visibleNavItems = user?.role === "admin"
    ? [{ to: "/admin/documents", labelKey: "admin", testId: "nav-admin-documents-link" }]
    : user?.profile_complete ? navItems : navItems.filter((item) => item.to === "/");

  const signOut = async () => {
    try {
      await logout();
      toast.success("You are signed out");
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  };

  return (
    <div className="flex min-h-svh flex-col bg-white text-[#141414]">
      <header className="z-30 border-b border-[#ececec] bg-white md:sticky md:top-0">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link to={user?.role === "admin" ? "/admin/documents" : "/"} className="flex min-h-11 items-center text-lg font-bold tracking-tight" data-testid="header-brand-logo">
            SurakshaCFO
          </Link>

          <nav className="order-last flex w-full flex-wrap items-center gap-1 md:order-none md:w-auto" data-testid="main-navigation">
            {visibleNavItems.map(({ to, labelKey, testId }) => (
              <Link
                key={to}
                to={to}
                data-testid={testId}
                aria-current={location.pathname === to ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-full px-3 text-[13px] font-semibold transition-colors ${location.pathname === to ? "bg-[#141414] text-white" : "text-[#555555] hover:bg-[#f5f5f5] hover:text-[#141414]"}`}
              >
                {t(labelKey)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2" data-testid="header-status-cluster">
            <LanguageSelect />
            {user?.role !== "admin" && <Link to="/account" className={`${pillOutline} !px-4 text-[13px]`} title={user?.name} data-testid="user-profile-settings-button">{t("account")}</Link>}
            <button type="button" onClick={signOut} className={`${pillOutline} size-11 !px-0`} aria-label={t("signOut")} title={t("signOut")} data-testid="logout-button"><LogOut className="size-4" /></button>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mx-auto w-full max-w-[1200px] px-4 pb-10 pt-4 sm:px-6" data-testid="app-disclaimer-footer">
        <div className="border-t border-[#ececec] pt-6 text-[13px] leading-[1.7] text-[#6b6b6b]">{footer ?? t("footer")}</div>
      </footer>
    </div>
  );
}
