import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, LogOut, Settings, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { navGroups } from "@/lib/nav";
import { useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { settingsTabs } from "@/types/settings";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

interface SidebarProps {
  navOpen: boolean;
  onClose: () => void;
  onPlaceholderClick: (label: string) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export function Sidebar({
  navOpen,
  onClose,
  onPlaceholderClick,
  collapsed,
  onToggleCollapsed,
}: SidebarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { can } = usePermissions();
  const { t } = useTranslation("nav");
  const visibleNavGroups = navGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => !item.module || can(item.module, "view")) }))
    .filter((group) => group.items.length > 0);
  const labelClass = collapsed ? "sm:hidden" : "sm:inline";
  const labelBlockClass = collapsed ? "sm:hidden" : "sm:block";
  const railJustify = collapsed
    ? "sm:justify-center sm:px-0"
    : "sm:justify-start sm:px-[18px]";
  const railJustifyNav = collapsed
    ? "sm:justify-center sm:px-0 sm:py-[11px]"
    : "sm:justify-start sm:px-3 sm:py-2.5";

  return (
    <>
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-[70] bg-[rgba(8,12,20,.5)] backdrop-blur-[2px] sm:hidden",
          navOpen ? "block" : "hidden",
        )}
      />
      <aside
        className={cn(
          "fixed top-0 left-0 z-[80] flex h-screen w-[236px] flex-shrink-0 flex-col overflow-y-auto overflow-x-hidden border-r border-[var(--border-subtle)] bg-[var(--surface-sidebar)] text-[var(--text-body)] transition-[width,transform] duration-200 ease-out sm:sticky",
          collapsed ? "sm:w-[74px]" : "sm:w-[236px]",
          navOpen
            ? "translate-x-0 shadow-[0_0_40px_rgba(0,0,0,.15)] sm:shadow-none"
            : "-translate-x-full sm:translate-x-0",
        )}
      >
        <div
          className={cn(
            "flex min-h-16 items-center gap-[11px] px-[18px] pt-5 pb-[22px]",
            collapsed &&
              "sm:flex-col sm:justify-center sm:gap-2 sm:px-0 sm:pb-4",
          )}
        >
          <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-[9px] bg-gradient-to-br from-[#2563eb] to-[#1e40af] shadow-[0_2px_8px_rgba(37,99,235,.35)]">
            <Truck className="size-[18px] text-white" strokeWidth={2} />
          </div>

          <span
            className={cn(
              "truncate text-[17px] font-extrabold tracking-tight text-[var(--text-heading)]",
              labelClass,
            )}
          >
            Fleetline
          </span>

          <button
            onClick={onToggleCollapsed}
            title={collapsed ? t("expandSidebar") : t("collapseSidebar")}
            className={cn(
              "hidden size-6 flex-shrink-0 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-muted)] shadow-sm transition-colors hover:border-[var(--status-blue-dot)] hover:text-[var(--status-blue-dot)] sm:flex",
              !collapsed && "ml-auto",
            )}
          >
            {collapsed ? (
              <ChevronRight className="size-3.5" strokeWidth={2.2} />
            ) : (
              <ChevronLeft className="size-3.5" strokeWidth={2.2} />
            )}
          </button>
        </div>

        <nav className="flex flex-1 flex-col px-3 pb-2">
          {visibleNavGroups.map((group, groupIndex) => (
            <div key={group.headingKey ?? `group-${groupIndex}`}>
              {group.headingKey && (
                <div className={cn("px-3 pt-4 pb-1.5", collapsed && "sm:px-0")}>
                  <span
                    className={cn(
                      "block truncate text-[10.5px] font-bold tracking-[.09em] text-[var(--text-subtle)] uppercase",
                      labelClass,
                    )}
                  >
                    {t(group.headingKey)}
                  </span>
                  <div
                    className={cn(
                      "hidden border-t border-[var(--border-subtle)]",
                      collapsed && "sm:mx-1 sm:block",
                    )}
                  />
                </div>
              )}

              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = item.to !== undefined && item.to === pathname;
                  const itemClassName = cn(
                    "flex items-center gap-3 rounded-[9px] px-3 py-2.5 font-semibold transition-colors",
                    railJustifyNav,
                    active
                      ? "bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)] shadow-[inset_2px_0_0_var(--status-blue-dot)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--surface-page)] hover:text-[var(--text-heading)]",
                  );
                  const icon = (
                    <item.icon
                      className="size-[18px] flex-shrink-0"
                      strokeWidth={1.8}
                      style={{ color: item.iconColor }}
                    />
                  );

                  const label = t(item.labelKey);

                  if (item.to) {
                    return (
                      <Link
                        key={item.labelKey}
                        to={item.to}
                        onClick={onClose}
                        className={itemClassName}
                      >
                        {icon}
                        <span className={cn("truncate text-sm", labelClass)}>
                          {label}
                        </span>
                      </Link>
                    );
                  }

                  return (
                    <a
                      key={item.labelKey}
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        onPlaceholderClick(label);
                        onClose();
                      }}
                      className={itemClassName}
                    >
                      {icon}
                      <span className={cn("truncate text-sm", labelClass)}>
                        {label}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <Link
          to={`/settings/${settingsTabs[0]}`}
          onClick={onClose}
          className={cn(
            "flex items-center gap-[11px] border-t border-[var(--border-subtle)] px-[18px] py-[14px] transition-colors hover:bg-[var(--surface-page)]",
            railJustify,
          )}
        >
          <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--status-blue-bg)] to-[var(--border-default)] text-[13px] font-bold text-[var(--status-blue-fg)]">
            {user ? initials(user.name) : "—"}
          </div>
          <div className={cn("min-w-0 flex-1", labelBlockClass)}>
            <div className="truncate text-[13px] leading-tight font-semibold text-[var(--text-heading)]">
              {user?.name ?? t("signedOut")}
            </div>
            <div className="truncate text-[11px] leading-tight text-[var(--text-muted)]">
              {user?.role ?? ""}
            </div>
          </div>
        </Link>

        <div className="flex flex-col gap-0.5 px-3 pb-5">
          <Link
            to={`/settings/${settingsTabs[0]}`}
            onClick={onClose}
            className={cn(
              "flex items-center gap-3 rounded-[9px] px-3 py-2.5 font-semibold transition-colors",
              railJustifyNav,
              pathname.startsWith("/settings")
                ? "bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)] shadow-[inset_2px_0_0_var(--status-blue-dot)]"
                : "text-[var(--text-muted)] hover:bg-[var(--surface-page)] hover:text-[var(--text-heading)]",
            )}
          >
            <Settings
              className="size-[18px] flex-shrink-0"
              strokeWidth={1.8}
              style={{ color: "var(--status-grey-dot)" }}
            />
            <span className={cn("truncate text-sm", labelClass)}>{t("settings")}</span>
          </Link>

          <button
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
            className={cn(
              "flex items-center gap-3 rounded-[9px] px-3 py-2.5 font-semibold text-[var(--text-muted)] transition-colors hover:bg-[var(--status-red-bg)] hover:text-[var(--status-red-fg)]",
              railJustifyNav,
            )}
          >
            <LogOut className="size-[18px] flex-shrink-0" strokeWidth={1.8} style={{ color: "var(--status-red-dot)" }} />
            <span className={cn("truncate text-sm", labelClass)}>{t("logOut")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
