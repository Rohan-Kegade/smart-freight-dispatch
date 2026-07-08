import { useCallback, useEffect, useMemo, useState } from "react"
import { useToast } from "@/hooks/useToast"
import { addUser, getSettings, setUserStatus, updateRolePermissions, updateUser } from "@/services/settingsService"
import { togglePermission, validateNewUser, type NewUserErrors } from "@/lib/settings-utils"
import type { ModulePermissions, NewUserInput, PermissionModule, RoleDefinition, UserAccount, UserRoleName } from "@/types/settings"

type UserModalMode = "add" | "edit"

export function useUsersRolesTab() {
  const { toast, showToast } = useToast()
  const [users, setUsers] = useState<UserAccount[]>([])
  const [roles, setRoles] = useState<RoleDefinition[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    getSettings().then((s) => {
      if (!alive) return
      setUsers(s.users)
      setRoles(s.roles)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  // --- Add / Edit user modal ---
  const [modalMode, setModalMode] = useState<UserModalMode>("add")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [userForm, setUserForm] = useState<NewUserInput>({ name: "", email: "", role: "Dispatcher" })
  const [attempted, setAttempted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const openAddModal = useCallback(() => {
    setModalMode("add")
    setEditingId(null)
    setUserForm({ name: "", email: "", role: "Dispatcher" })
    setAttempted(false)
    setModalOpen(true)
  }, [])

  const openEditModal = useCallback((u: UserAccount) => {
    setModalMode("edit")
    setEditingId(u.id)
    setUserForm({ name: u.name, email: u.email, role: u.role })
    setAttempted(false)
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => setModalOpen(false), [])

  const setUserFormField = useCallback(<K extends keyof NewUserInput>(key: K, value: NewUserInput[K]) => {
    setUserForm((f) => ({ ...f, [key]: value }))
  }, [])

  const userFormErrors: NewUserErrors = validateNewUser(userForm)

  const submitUserForm = useCallback(async () => {
    setAttempted(true)
    if (Object.keys(validateNewUser(userForm)).length > 0) {
      showToast("⚠ Please fix the highlighted fields")
      return
    }
    setSubmitting(true)
    try {
      if (modalMode === "add") {
        const created = await addUser(userForm)
        setUsers((u) => [created, ...u])
        showToast(`✓ Invite sent to ${created.email}`)
      } else if (editingId) {
        const updated = await updateUser(editingId, userForm)
        setUsers((u) => u.map((x) => (x.id === updated.id ? updated : x)))
        showToast(`✓ ${updated.name} updated`)
      }
      setModalOpen(false)
    } finally {
      setSubmitting(false)
    }
  }, [modalMode, editingId, userForm, showToast])

  // --- Deactivate / reactivate (confirmed) ---
  const [confirmTarget, setConfirmTarget] = useState<UserAccount | null>(null)

  const requestDeactivate = useCallback((u: UserAccount) => setConfirmTarget(u), [])
  const cancelDeactivate = useCallback(() => setConfirmTarget(null), [])

  const confirmDeactivate = useCallback(async () => {
    if (!confirmTarget) return
    const nextStatus = confirmTarget.status === "active" ? "inactive" : "active"
    const updated = await setUserStatus(confirmTarget.id, nextStatus)
    setUsers((u) => u.map((x) => (x.id === updated.id ? updated : x)))
    showToast(nextStatus === "inactive" ? `✖ ${updated.name} deactivated` : `✓ ${updated.name} reactivated`)
    setConfirmTarget(null)
  }, [confirmTarget, showToast])

  // --- Role permission matrix ---
  const [roleDraft, setRoleDraft] = useState<Record<UserRoleName, RoleDefinition["permissions"]> | null>(null)

  useEffect(() => {
    if (roles.length && !roleDraft) {
      setRoleDraft(Object.fromEntries(roles.map((r) => [r.name, r.permissions])) as Record<UserRoleName, RoleDefinition["permissions"]>)
    }
  }, [roles, roleDraft])

  const toggleRolePermission = useCallback((roleName: UserRoleName, module: PermissionModule, key: keyof ModulePermissions) => {
    setRoleDraft((d) => (d ? { ...d, [roleName]: togglePermission(d[roleName], module, key) } : d))
  }, [])

  const roleDirty = useCallback(
    (roleName: UserRoleName) => {
      const original = roles.find((r) => r.name === roleName)?.permissions
      return !!roleDraft && !!original && JSON.stringify(roleDraft[roleName]) !== JSON.stringify(original)
    },
    [roles, roleDraft]
  )

  const saveRolePermissions = useCallback(
    async (roleName: UserRoleName) => {
      if (!roleDraft) return
      const updated = await updateRolePermissions(roleName, roleDraft[roleName])
      setRoles((rs) => rs.map((r) => (r.name === updated.name ? updated : r)))
      showToast(`✓ ${roleName} permissions saved`)
    },
    [roleDraft, showToast]
  )

  const activeCount = useMemo(() => users.filter((u) => u.status === "active").length, [users])

  return {
    toast,
    loading,
    users,
    activeCount,
    roles,

    modalOpen,
    modalMode,
    userForm,
    userFormErrors: attempted ? userFormErrors : {},
    submitting,
    openAddModal,
    openEditModal,
    closeModal,
    setUserFormField,
    submitUserForm,

    confirmTarget,
    requestDeactivate,
    cancelDeactivate,
    confirmDeactivate,

    roleDraft,
    toggleRolePermission,
    roleDirty,
    saveRolePermissions,
  }
}

export type UseUsersRolesTab = ReturnType<typeof useUsersRolesTab>
