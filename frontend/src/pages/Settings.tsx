import type { ReactNode } from "react"
import { Navigate, useParams } from "react-router-dom"
import { Menu } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { SettingsNav } from "@/components/settings/SettingsNav"
import { MyProfileTab } from "@/components/settings/tabs/MyProfileTab"
import { CompanyProfileTab } from "@/components/settings/tabs/CompanyProfileTab"
import { UsersRolesTab } from "@/components/settings/tabs/UsersRolesTab"
import { MatchingConfigTab } from "@/components/settings/tabs/MatchingConfigTab"
import { NotificationsTab } from "@/components/settings/tabs/NotificationsTab"
import { ComplianceTab } from "@/components/settings/tabs/ComplianceTab"
import { IntegrationsTab } from "@/components/settings/tabs/IntegrationsTab"
import { PreferencesTab } from "@/components/settings/tabs/PreferencesTab"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useSettingsNavCollapse } from "@/hooks/useSettingsNavCollapse"
import { useMyProfileTab } from "@/hooks/useMyProfileTab"
import { useCompanyProfileTab } from "@/hooks/useCompanyProfileTab"
import { useUsersRolesTab } from "@/hooks/useUsersRolesTab"
import { useMatchingConfigTab } from "@/hooks/useMatchingConfigTab"
import { useNotificationsTab } from "@/hooks/useNotificationsTab"
import { useComplianceTab } from "@/hooks/useComplianceTab"
import { useIntegrationsTab } from "@/hooks/useIntegrationsTab"
import { usePreferencesTab } from "@/hooks/usePreferencesTab"
import { usePermissions } from "@/context/PermissionsContext"
import { settingsTabs, selfServiceSettingsTabs } from "@/types/settings"
import type { SettingsTabKey } from "@/types/settings"

export function Settings() {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  const { tab: tabParam } = useParams<{ tab: string }>()
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const { collapsed: navCollapsed, toggleCollapsed: toggleNavCollapsed } = useSettingsNavCollapse()
  const { can } = usePermissions()

  const profile = useMyProfileTab()
  const company = useCompanyProfileTab()
  const users = useUsersRolesTab()
  const matching = useMatchingConfigTab()
  const notifications = useNotificationsTab()
  const compliance = useComplianceTab()
  const integrations = useIntegrationsTab()
  const preferences = usePreferencesTab()

  const canViewOrgSettings = can("settings", "view")

  if (!tabParam || !settingsTabs.includes(tabParam as SettingsTabKey)) {
    return <Navigate to={`/settings/${settingsTabs[0]}`} replace />
  }
  const tab = tabParam as SettingsTabKey

  // Org-wide config tabs stay gated behind the "settings" permission — everything else
  // (My Profile, General Preferences) is every user's own account, always reachable.
  if (!canViewOrgSettings && !selfServiceSettingsTabs.includes(tab)) {
    return <Navigate to="/settings/profile" replace />
  }

  const panels: Record<SettingsTabKey, { node: ReactNode; toast: string }> = {
    profile: { node: <MyProfileTab tab={profile} />, toast: profile.toast },
    company: { node: <CompanyProfileTab tab={company} />, toast: company.toast },
    users: { node: <UsersRolesTab tab={users} />, toast: users.toast },
    matching: { node: <MatchingConfigTab tab={matching} />, toast: matching.toast },
    notifications: { node: <NotificationsTab tab={notifications} />, toast: notifications.toast },
    compliance: { node: <ComplianceTab tab={compliance} />, toast: compliance.toast },
    integrations: { node: <IntegrationsTab tab={integrations} />, toast: integrations.toast },
    preferences: { node: <PreferencesTab tab={preferences} />, toast: preferences.toast },
  }

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-sidebar)]">
      <Sidebar navOpen={navOpen} onClose={closeNav} onPlaceholderClick={() => {}} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex items-center gap-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-sidebar)]/90 px-4 py-4 backdrop-blur-md sm:px-8">
          <button
            onClick={toggleNav}
            className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)] sm:hidden"
          >
            <Menu className="size-5" strokeWidth={2} />
          </button>
          <div>
            <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight text-[var(--text-heading)]">{tCommon("settings")}</h1>
            <p className="m-0 mt-0.5 text-[12.5px] text-[var(--text-muted)]">
              {canViewOrgSettings ? t("Organization-wide configuration for admins and dispatch leads.") : t("Manage your personal account.")}
            </p>
          </div>
        </header>

        <div className="flex w-full flex-1 flex-col gap-6 p-4 sm:p-6 sm:px-8 sm:pb-14 lg:flex-row lg:items-start">
          <SettingsNav active={tab} canViewOrgSettings={canViewOrgSettings} collapsed={navCollapsed} onToggleCollapsed={toggleNavCollapsed} />
          <div className="min-w-0 flex-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-[0_1px_2px_rgba(15,23,42,.04)] sm:p-7">{panels[tab].node}</div>
        </div>
      </main>

      <Toast message={panels[tab].toast} />
    </div>
  )
}
