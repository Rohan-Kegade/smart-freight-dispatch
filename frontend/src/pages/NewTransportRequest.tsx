import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { RequestTopBar } from "@/components/transport-request/RequestTopBar"
import { ModeTabs } from "@/components/transport-request/ModeTabs"
import { AiInputCard } from "@/components/transport-request/AiInputCard"
import { ShimmerCard } from "@/components/transport-request/ShimmerCard"
import { ParsedBanner } from "@/components/transport-request/ParsedBanner"
import { ClientContactSection } from "@/components/transport-request/ClientContactSection"
import { CargoDetailsSection } from "@/components/transport-request/CargoDetailsSection"
import { RouteTimingSection } from "@/components/transport-request/RouteTimingSection"
import { AdvancedSection } from "@/components/transport-request/AdvancedSection"
import { ActionBar } from "@/components/transport-request/ActionBar"
import { AddClientModal } from "@/components/client-master/AddClientModal"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useTransportRequest } from "@/hooks/useTransportRequest"

export function NewTransportRequest() {
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const tr = useTransportRequest()
  const { t } = useTranslation("requests")

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => tr.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <RequestTopBar savedCount={tr.savedCount} onToggleNav={toggleNav} onViewAll={tr.onViewAll} isEditing={tr.isEditing} />
        {!tr.isEditing && <ModeTabs mode={tr.mode} onModeChange={tr.setMode} />}

        <div className="flex w-full max-w-[940px] flex-1 flex-col gap-4 self-center p-4 pb-6 sm:p-5 sm:px-6 sm:pb-[30px]">
          {tr.initializing && (
            <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center text-[13.5px] font-semibold text-[var(--text-muted)]">
              {t("Loading request…")}
            </div>
          )}

          {tr.showAiCard && (
            <AiInputCard
              aiText={tr.aiText}
              onAiTextChange={tr.setAiText}
              mic={tr.mic}
              onMic={tr.onMic}
              parsing={tr.parsing}
              onParse={tr.onParse}
              onSwitchManual={() => tr.setMode("manual")}
            />
          )}

          {tr.showShimmer && <ShimmerCard />}

          {tr.showParsedBanner && (
            <ParsedBanner
              filledCount={tr.filledCount}
              verifyCount={tr.verifyCount}
              showOriginal={tr.showOriginal}
              onToggleOriginal={tr.toggleOriginal}
              originalText={tr.aiText}
            />
          )}

          {tr.showForm && !tr.initializing && (
            <>
              <ClientContactSection tr={tr} />
              <CargoDetailsSection tr={tr} />
              <RouteTimingSection tr={tr} />
              <AdvancedSection tr={tr} />
            </>
          )}
        </div>

        <ActionBar
          savedCount={tr.savedCount}
          saving={tr.saving || tr.initializing}
          onViewAll={tr.onViewAll}
          onSaveDraft={tr.onSaveDraft}
          onSaveLater={tr.onSaveLater}
          onSaveMatch={tr.onSaveMatch}
        />
      </main>

      <AddClientModal open={tr.quickAddOpen} initialCompanyName={tr.form.clientName} onClose={tr.closeQuickAdd} onCreated={tr.onQuickAddCreated} />
      <Toast message={tr.toast} actionLabel={tr.toastAction} onAction={tr.onToastAction} />
    </div>
  )
}
