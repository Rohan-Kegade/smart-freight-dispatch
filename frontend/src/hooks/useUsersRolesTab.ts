import { useCallback, useEffect, useMemo, useState } from "react"
import i18n from "@/i18n"
import { useToast } from "@/hooks/useToast"
import { usePermissions } from "@/context/PermissionsContext"
import { useAuth } from "@/context/AuthContext"
import { errorMessage } from "@/services/apiClient"
import { getRoles, createRole, deleteRole, updateRolePermissions } from "@/services/roleService"
import { deleteUser, getUsers, inviteUser, setUserStatus, updateUser } from "@/services/userService"
import { togglePermission, validateNewRole, validateNewUser, type NewRoleErrors, type NewUserErrors } from "@/lib/settings-utils"
import { DRIVER_ROLE_NAME, SUPER_ADMIN_ROLE_NAME } from "@/types/settings"
import type { ModulePermissions, NewRoleInput, NewUserInput, PermissionModule, RoleDefinition, UserAccount } from "@/types/settings"

type UserModalMode = "add" | "edit"

export function useUsersRolesTab() {
  const { toast, showToast } = useToast()
  const { can } = usePermissions()
  const { user: currentUser } = useAuth()
  const canManage = can("settings", "create") // add users / add roles
  const canEdit = can("settings", "edit") // edit users, deactivate, edit role permissions
  const canDelete = can("settings", "delete") // delete users, delete roles

  const [users, setUsers] = useState<UserAccount[]>([])
  const [roles, setRoles] = useState<RoleDefinition[]>([])
  const [loading, setLoading] = useState(true)

  const loadUsersRoles = useCallback(() => {
    setLoading(true)
    return Promise.all([getUsers(), getRoles()]).then(([u, r]) => {
      setUsers(u)
      setRoles(r)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    void loadUsersRoles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // --- Add / Edit user modal ---
  const [modalMode, setModalMode] = useState<UserModalMode>("add")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [userForm, setUserForm] = useState<NewUserInput>({ name: "", email: "", roleId: "" })
  const [attempted, setAttempted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  // No email service exists yet — surfaced directly in the UI after a successful invite
  // instead of actually emailed. Cleared whenever the modal is (re)opened.
  const [inviteResult, setInviteResult] = useState<{ email: string; inviteUrl: string } | null>(null)

  // Driver accounts must be created via Driver Master's "Invite to Driver Portal" (which sets the
  // driverId link) — picking "Driver" here would create a role-only account that looks legitimate
  // but fails Driver Portal login. Editing an existing user still shows their real current role,
  // Driver included, since renaming/updating them doesn't touch their driverId link.
  const assignableRoles = useMemo(() => (modalMode === "add" ? roles.filter((r) => r.name !== DRIVER_ROLE_NAME) : roles), [roles, modalMode])

  const openAddModal = useCallback(() => {
    setModalMode("add")
    setEditingId(null)
    setUserForm({ name: "", email: "", roleId: roles.find((r) => r.name !== SUPER_ADMIN_ROLE_NAME && r.name !== DRIVER_ROLE_NAME)?.id ?? roles[0]?.id ?? "" })
    setAttempted(false)
    setInviteResult(null)
    setModalOpen(true)
  }, [roles])

  const openEditModal = useCallback(
    (u: UserAccount) => {
      setModalMode("edit")
      setEditingId(u.id)
      setUserForm({ name: u.name, email: u.email, roleId: roles.find((r) => r.name === u.role)?.id ?? "" })
      setAttempted(false)
      setInviteResult(null)
      setModalOpen(true)
    },
    [roles]
  )

  const closeModal = useCallback(() => setModalOpen(false), [])

  const setUserFormField = useCallback(<K extends keyof NewUserInput>(key: K, value: NewUserInput[K]) => {
    setUserForm((f) => ({ ...f, [key]: value }))
  }, [])

  const userFormErrors: NewUserErrors = validateNewUser(userForm)

  const submitUserForm = useCallback(async () => {
    setAttempted(true)
    if (Object.keys(validateNewUser(userForm)).length > 0) {
      showToast(i18n.t("⚠ Please fix the highlighted fields", { ns: "settings" }))
      return
    }
    setSubmitting(true)
    try {
      if (modalMode === "add") {
        const { user: created, inviteUrl } = await inviteUser(userForm)
        setUsers((u) => [created, ...u])
        setInviteResult({ email: created.email, inviteUrl })
        showToast(i18n.t("✓ Invite created for {{email}}", { ns: "settings", email: created.email }))
      } else if (editingId) {
        const updated = await updateUser(editingId, userForm)
        setUsers((u) => u.map((x) => (x.id === updated.id ? updated : x)))
        showToast(i18n.t("✓ {{name}} updated", { ns: "settings", name: updated.name }))
        setModalOpen(false)
      }
    } catch (err) {
      showToast(i18n.t("⚠ {{message}}", { ns: "settings", message: errorMessage(err) }))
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
    try {
      const updated = await setUserStatus(confirmTarget.id, nextStatus)
      setUsers((u) => u.map((x) => (x.id === updated.id ? updated : x)))
      showToast(
        nextStatus === "inactive"
          ? i18n.t("✖ {{name}} deactivated", { ns: "settings", name: updated.name })
          : i18n.t("✓ {{name}} reactivated", { ns: "settings", name: updated.name })
      )
    } catch (err) {
      showToast(i18n.t("⚠ {{message}}", { ns: "settings", message: errorMessage(err) }))
    } finally {
      setConfirmTarget(null)
    }
  }, [confirmTarget, showToast])

  // --- Delete user (confirmed) ---
  const [deleteUserTarget, setDeleteUserTarget] = useState<UserAccount | null>(null)

  const requestDeleteUser = useCallback((u: UserAccount) => setDeleteUserTarget(u), [])
  const cancelDeleteUser = useCallback(() => setDeleteUserTarget(null), [])

  const confirmDeleteUser = useCallback(async () => {
    if (!deleteUserTarget) return
    try {
      await deleteUser(deleteUserTarget.id)
      setUsers((u) => u.filter((x) => x.id !== deleteUserTarget.id))
      showToast(i18n.t('✖ {{name}} deleted', { ns: "settings", name: deleteUserTarget.name }))
    } catch (err) {
      showToast(i18n.t("⚠ {{message}}", { ns: "settings", message: errorMessage(err) }))
    } finally {
      setDeleteUserTarget(null)
    }
  }, [deleteUserTarget, showToast])

  // --- Role permission matrix (keyed by role id — name is only unique per-org, not stable
  // enough to key React state off since custom roles can theoretically collide across a
  // rename-free lifetime, and the backend addresses roles by id everywhere) ---
  const [roleDraft, setRoleDraft] = useState<Record<string, RoleDefinition["permissions"]> | null>(null)

  useEffect(() => {
    if (roles.length && !roleDraft) {
      setRoleDraft(Object.fromEntries(roles.map((r) => [r.id, r.permissions])))
    }
  }, [roles, roleDraft])

  const toggleRolePermission = useCallback(
    (roleId: string, module: PermissionModule, key: keyof ModulePermissions) => {
      if (roles.find((r) => r.id === roleId)?.name === SUPER_ADMIN_ROLE_NAME) return
      setRoleDraft((d) => (d ? { ...d, [roleId]: togglePermission(d[roleId], module, key) } : d))
    },
    [roles]
  )

  const roleDirty = useCallback(
    (roleId: string) => {
      const original = roles.find((r) => r.id === roleId)?.permissions
      return !!roleDraft && !!original && JSON.stringify(roleDraft[roleId]) !== JSON.stringify(original)
    },
    [roles, roleDraft]
  )

  const saveRolePermissions = useCallback(
    async (roleId: string) => {
      if (!roleDraft) return
      const roleName = roles.find((r) => r.id === roleId)?.name ?? i18n.t("Role", { ns: "settings" })
      try {
        const updated = await updateRolePermissions(roleId, roleDraft[roleId])
        setRoles((rs) => rs.map((r) => (r.id === updated.id ? updated : r)))
        showToast(i18n.t("✓ {{roleName}} permissions saved", { ns: "settings", roleName }))
      } catch (err) {
        showToast(i18n.t("⚠ {{message}}", { ns: "settings", message: errorMessage(err) }))
      }
    },
    [roleDraft, roles, showToast]
  )

  // --- Add role modal ---
  const [roleModalOpen, setRoleModalOpen] = useState(false)
  const [roleForm, setRoleForm] = useState<NewRoleInput>({ name: "", description: "" })
  const [roleAttempted, setRoleAttempted] = useState(false)
  const [submittingRole, setSubmittingRole] = useState(false)

  const openAddRoleModal = useCallback(() => {
    setRoleForm({ name: "", description: "" })
    setRoleAttempted(false)
    setRoleModalOpen(true)
  }, [])

  const closeRoleModal = useCallback(() => setRoleModalOpen(false), [])

  const setRoleFormField = useCallback(<K extends keyof NewRoleInput>(key: K, value: NewRoleInput[K]) => {
    setRoleForm((f) => ({ ...f, [key]: value }))
  }, [])

  const roleFormErrors: NewRoleErrors = validateNewRole(roleForm, roles.map((r) => r.name))

  const submitRoleForm = useCallback(async () => {
    setRoleAttempted(true)
    if (Object.keys(validateNewRole(roleForm, roles.map((r) => r.name))).length > 0) {
      showToast(i18n.t("⚠ Please fix the highlighted fields", { ns: "settings" }))
      return
    }
    setSubmittingRole(true)
    try {
      const created = await createRole(roleForm)
      setRoles((rs) => [...rs, created])
      setRoleDraft((d) => (d ? { ...d, [created.id]: created.permissions } : d))
      showToast(i18n.t('✓ Role "{{name}}" created', { ns: "settings", name: created.name }))
      setRoleModalOpen(false)
    } catch (err) {
      showToast(i18n.t("⚠ {{message}}", { ns: "settings", message: errorMessage(err) }))
    } finally {
      setSubmittingRole(false)
    }
  }, [roleForm, roles, showToast])

  // --- Delete role (confirmed) ---
  const [deleteRoleTarget, setDeleteRoleTarget] = useState<RoleDefinition | null>(null)

  const requestDeleteRole = useCallback((r: RoleDefinition) => setDeleteRoleTarget(r), [])
  const cancelDeleteRole = useCallback(() => setDeleteRoleTarget(null), [])

  const confirmDeleteRole = useCallback(async () => {
    if (!deleteRoleTarget) return
    try {
      await deleteRole(deleteRoleTarget.id)
      setRoles((rs) => rs.filter((r) => r.id !== deleteRoleTarget.id))
      setRoleDraft((d) => {
        if (!d) return d
        const { [deleteRoleTarget.id]: _removed, ...rest } = d
        return rest
      })
      showToast(i18n.t('✖ Role "{{name}}" deleted', { ns: "settings", name: deleteRoleTarget.name }))
    } catch (err) {
      showToast(i18n.t("⚠ {{message}}", { ns: "settings", message: errorMessage(err) }))
    } finally {
      setDeleteRoleTarget(null)
    }
  }, [deleteRoleTarget, showToast])

  const activeCount = useMemo(() => users.filter((u) => u.status === "active").length, [users])

  return {
    toast,
    loading,
    reload: loadUsersRoles,
    users,
    activeCount,
    roles,
    assignableRoles,
    canManage,
    canEdit,
    canDelete,

    modalOpen,
    modalMode,
    userForm,
    userFormErrors: attempted ? userFormErrors : {},
    submitting,
    inviteResult,
    openAddModal,
    openEditModal,
    closeModal,
    setUserFormField,
    submitUserForm,

    confirmTarget,
    requestDeactivate,
    cancelDeactivate,
    confirmDeactivate,

    currentUserId: currentUser?.id ?? null,
    deleteUserTarget,
    requestDeleteUser,
    cancelDeleteUser,
    confirmDeleteUser,

    roleDraft,
    toggleRolePermission,
    roleDirty,
    saveRolePermissions,

    roleModalOpen,
    roleForm,
    roleFormErrors: roleAttempted ? roleFormErrors : {},
    submittingRole,
    openAddRoleModal,
    closeRoleModal,
    setRoleFormField,
    submitRoleForm,

    deleteRoleTarget,
    requestDeleteRole,
    cancelDeleteRole,
    confirmDeleteRole,
  }
}

export type UseUsersRolesTab = ReturnType<typeof useUsersRolesTab>
