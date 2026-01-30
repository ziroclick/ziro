<script lang="ts">
  import { onMount } from "svelte";
  import {
    Users,
    Plus,
    Search,
    MoreHorizontal,
    Shield,
    Edit,
    Trash2,
    Mail,
    UserPlus,
    Filter,
    Download,
    Crown,
    Pencil,
    Eye,
    User,
    Loader2,
    RefreshCw,
    Copy,
    Check,
  } from "lucide-svelte";
  import { usersStore } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";
  import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
  import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";

  type UserRole = "admin" | "editor" | "author" | "viewer" | "platform_admin";

  let searchQuery = "";
  let roleFilter: UserRole | "all" = "all";
  let selectedUsers: string[] = [];
  let showAddModal = false;

  // Add User Form State
  let newUserName = "";
  let newUserEmail = "";
  let newUserRole: UserRole = "viewer";
  let newUserPassword = "";
  let isSubmitting = false;
  let passwordCopied = false;

  // Edit User State
  let showEditModal = false;
  let editingUser: (typeof $usersStore.items)[0] | null = null;
  let editUserName = "";
  let editUserRole: UserRole = "viewer";

  function generatePin(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  function regeneratePassword() {
    newUserPassword = generatePin();
    passwordCopied = false;
  }

  async function copyPassword() {
    await navigator.clipboard.writeText(newUserPassword);
    passwordCopied = true;
    setTimeout(() => (passwordCopied = false), 2000);
  }

  function resetAddForm() {
    newUserName = "";
    newUserEmail = "";
    newUserRole = "viewer";
    newUserPassword = generatePin();
    isSubmitting = false;
  }

  function openAddModal() {
    resetAddForm();
    showAddModal = true;
  }

  async function handleAddUser(e: Event) {
    e.preventDefault();

    if (!newUserName.trim() || !newUserEmail.trim()) {
      toastStore.error("Name and email are required");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUserEmail)) {
      toastStore.error("Please enter a valid email address");
      return;
    }

    isSubmitting = true;

    const user = await usersStore.create({
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      password: newUserPassword,
    } as any);

    isSubmitting = false;

    if (user) {
      toastStore.success(`User created! Temporary PIN: ${newUserPassword}`);
      showAddModal = false;
      resetAddForm();
    } else {
      toastStore.error($usersStore.error || "Failed to create user");
    }
  }

  function openEditModal(user: (typeof $usersStore.items)[0]) {
    editingUser = user;
    editUserName = user.name || "";
    editUserRole = user.role as UserRole;
    showEditModal = true;
  }

  async function handleEditUser(e: Event) {
    e.preventDefault();
    if (!editingUser) return;

    isSubmitting = true;
    const updated = await usersStore.update(editingUser.id, {
      name: editUserName.trim(),
      role: editUserRole,
    });
    isSubmitting = false;

    if (updated) {
      toastStore.success("User updated successfully");
      showEditModal = false;
      editingUser = null;
    } else {
      toastStore.error($usersStore.error || "Failed to update user");
    }
  }

  onMount(() => {
    usersStore.fetch();
  });

  const roleColors: Record<UserRole, string> = {
    admin: "bg-red-500/10 text-red-500",
    editor: "bg-blue-500/10 text-blue-500",
    author: "bg-green-500/10 text-green-500",
    viewer: "bg-gray-500/10 text-gray-500",
    platform_admin: "bg-purple-500/10 text-purple-500",
  };

  const roleIcons: Record<UserRole, typeof Crown> = {
    admin: Crown,
    editor: Pencil,
    author: Edit,
    viewer: Eye,
    platform_admin: Shield,
  };

  const roleTabs: (UserRole | "all")[] = [
    "all",
    "admin",
    "editor",
    "author",
    "viewer",
  ];

  function handleRoleFilter(role: UserRole | "all") {
    roleFilter = role;
    if (role === "all") {
      usersStore.setFilters({ role: undefined });
    } else {
      usersStore.setFilters({ role });
    }
  }

  function handleSearch() {
    usersStore.search(searchQuery);
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this user?")) {
      const success = await usersStore.delete(id);
      if (success) {
        toastStore.success("User deleted");
        selectedUsers = selectedUsers.filter((uid) => uid !== id);
      }
    }
  }

  function toggleSelect(id: string) {
    if (selectedUsers.includes(id)) {
      selectedUsers = selectedUsers.filter((uid) => uid !== id);
    } else {
      selectedUsers = [...selectedUsers, id];
    }
  }

  $: filteredUsers = $usersStore.items;

  type RoleKey = "all" | UserRole;
  let roleCounts: Record<RoleKey, number>;

  $: roleCounts = {
    all: $usersStore.total,
    admin: $usersStore.items.filter((u) => u.role === "admin").length,
    editor: $usersStore.items.filter((u) => u.role === "editor").length,
    author: $usersStore.items.filter((u) => u.role === "author").length,
    viewer: $usersStore.items.filter((u) => u.role === "viewer").length,
    platform_admin: $usersStore.items.filter((u) => u.role === "platform_admin")
      .length,
  };

  function getRoleCount(role: RoleKey): number {
    return roleCounts?.[role] ?? 0;
  }

  function toggleSelectAll() {
    if (selectedUsers.length === filteredUsers.length) {
      selectedUsers = [];
    } else {
      selectedUsers = filteredUsers.map((u) => u.id);
    }
  }

  function getInitials(name: string): string {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }
</script>

<svelte:head>
  <title>Users | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold flex items-center gap-2">
        <Users class="w-6 h-6" />
        Users
      </h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Manage your team and permissions
      </p>
    </div>
    <LiquidButton variant="primary" on:click={() => (showAddModal = true)}>
      <UserPlus class="w-4 h-4 mr-2" />
      Add User
    </LiquidButton>
  </div>

  <!-- Role Tabs -->
  <div class="flex gap-2 overflow-x-auto pb-2">
    {#each roleTabs as role}
      <LiquidButton
        variant={roleFilter === role ? "secondary" : "ghost"}
        size="sm"
        className={roleFilter === role ? "bg-[var(--accent)] text-white" : ""}
        on:click={() => handleRoleFilter(role)}
      >
        {role === "all"
          ? "All Users"
          : role.charAt(0).toUpperCase() + role.slice(1)}
        <span
          class="ml-2 px-1.5 py-0.5 rounded-full text-xs
          {roleFilter === role ? 'bg-white/20' : 'bg-[var(--bg-surface)]'}"
        >
          {getRoleCount(role)}
        </span>
      </LiquidButton>
    {/each}
  </div>

  <!-- Filters Bar -->
  <GlassCard className="p-4">
    <div class="flex items-center gap-4">
      <!-- Search -->
      <div class="relative flex-1 max-w-md">
        <GlossInput
          placeholder="Search users..."
          className="w-full"
          bind:value={searchQuery}
        >
          <Search slot="icon" class="w-4 h-4 text-[var(--text-tertiary)]" />
        </GlossInput>
      </div>

      <div class="flex items-center gap-2 ml-auto">
        <LiquidButton variant="secondary">
          <Download class="w-4 h-4 mr-2" />
          Export
        </LiquidButton>
      </div>
    </div>
  </GlassCard>

  <!-- Bulk Actions -->
  {#if selectedUsers.length > 0}
    <GlassCard className="p-4 bg-[var(--accent)]/5 border-[var(--accent)]/20">
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium"
          >{selectedUsers.length} users selected</span
        >
        <div class="flex items-center gap-2">
          <LiquidButton variant="secondary" size="sm">
            <Mail class="w-4 h-4 mr-2" />
            Send Email
          </LiquidButton>
          <LiquidButton variant="danger" size="sm">
            <Trash2 class="w-4 h-4 mr-2" />
            Delete
          </LiquidButton>
        </div>
      </div>
    </GlassCard>
  {/if}

  <!-- Users Grid -->
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {#each filteredUsers as user}
      <GlassCard
        className="p-4 hover:shadow-lg transition-transform hover:scale-[1.01]"
      >
        <div class="flex items-start gap-4">
          <!-- Checkbox -->
          <input
            type="checkbox"
            checked={selectedUsers.includes(user.id)}
            on:change={() => toggleSelect(user.id)}
            class="mt-1 accent-violet-500"
          />

          <!-- Avatar -->
          <div
            class="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--accent)] to-purple-500 flex items-center justify-center text-white font-medium flex-shrink-0"
          >
            {getInitials(user.name || "U")}
          </div>

          <!-- Info -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <h3 class="font-medium truncate">{user.name || "Unnamed"}</h3>
              <span
                class="px-2 py-0.5 rounded-full text-xs font-medium {roleColors[
                  user.role
                ]} flex items-center gap-1"
              >
                <svelte:component this={roleIcons[user.role]} class="w-3 h-3" />
                {user.role}
              </span>
            </div>
            <p class="text-sm text-[var(--text-secondary)] truncate">
              {user.email}
            </p>
            <div
              class="flex items-center gap-4 mt-2 text-xs text-[var(--text-tertiary)]"
            >
              <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span
              >
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-1">
            <LiquidButton
              variant="ghost"
              size="icon"
              on:click={() => openEditModal(user)}
              title="Edit user"
            >
              <Pencil class="w-4 h-4" />
            </LiquidButton>
            <LiquidButton
              variant="ghost"
              size="icon"
              className="text-[var(--error)]"
              on:click={() => handleDelete(user.id)}
              title="Delete user"
            >
              <Trash2 class="w-4 h-4" />
            </LiquidButton>
          </div>
        </div>
      </GlassCard>
    {/each}
  </div>

  <!-- Empty State -->
  {#if filteredUsers.length === 0}
    <GlassCard className="p-12 text-center">
      <Users class="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
      <h3 class="text-lg font-medium mb-2">No users found</h3>
      <p class="text-[var(--text-secondary)] mb-4">
        {searchQuery
          ? "Try adjusting your search"
          : "Add your first team member"}
      </p>
      <LiquidButton variant="primary" on:click={() => (showAddModal = true)}>
        <UserPlus class="w-4 h-4 mr-2" />
        Add User
      </LiquidButton>
    </GlassCard>
  {/if}
</div>

<!-- Add User Modal -->
{#if showAddModal}
  <div
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    role="button"
    tabindex="0"
    on:click|self={() => (showAddModal = false)}
    on:keydown={(e) => e.key === "Escape" && (showAddModal = false)}
  >
    <GlassCard className="w-full max-w-md p-6">
      <h2 class="text-lg font-semibold mb-4">Add New User</h2>
      <form class="space-y-4" on:submit={handleAddUser}>
        <GlossInput
          label="Name *"
          placeholder="Full name"
          bind:value={newUserName}
          className="w-full"
        />
        <GlossInput
          label="Email *"
          type="email"
          placeholder="email@example.com"
          bind:value={newUserEmail}
          className="w-full"
        />
        <div>
          <label
            for="user-role"
            class="block text-sm font-medium mb-1 ml-1 text-[var(--text-secondary)]"
            >Role</label
          >
          <div class="relative">
            <select
              id="user-role"
              class="w-full bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-transparent focus:border-violet-500/50 rounded-xl px-4 py-2.5 outline-none transition-all"
              bind:value={newUserRole}
            >
              <option value="viewer">Viewer</option>
              <option value="author">Author</option>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <div>
          <label
            for="user-pin"
            class="block text-sm font-medium mb-1 ml-1 text-[var(--text-secondary)]"
            >Temporary PIN (6 digits)</label
          >
          <div class="flex gap-2">
            <GlossInput
              id="user-pin"
              className="flex-1 font-mono text-lg tracking-widest text-center"
              bind:value={newUserPassword}
              disabled
            />
            <LiquidButton
              type="button"
              variant="secondary"
              size="icon"
              on:click={regeneratePassword}
            >
              <RefreshCw class="w-4 h-4" />
            </LiquidButton>
            <LiquidButton
              type="button"
              variant="secondary"
              size="icon"
              on:click={copyPassword}
            >
              {#if passwordCopied}
                <Check class="w-4 h-4 text-green-500" />
              {:else}
                <Copy class="w-4 h-4" />
              {/if}
            </LiquidButton>
          </div>
          <p class="text-xs text-[var(--text-tertiary)] mt-1 ml-1">
            Share this PIN with the user. They should change it after first
            login.
          </p>
        </div>
        <div class="flex items-center gap-2 pt-4">
          <LiquidButton
            type="button"
            variant="ghost"
            className="flex-1"
            on:click={() => (showAddModal = false)}
            disabled={isSubmitting}
          >
            Cancel
          </LiquidButton>
          <LiquidButton
            type="submit"
            variant="primary"
            className="flex-1"
            disabled={isSubmitting}
            loading={isSubmitting}
          >
            Create User
          </LiquidButton>
        </div>
      </form>
    </GlassCard>
  </div>
{/if}

<!-- Edit User Modal -->
{#if showEditModal && editingUser}
  <div
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    role="button"
    tabindex="0"
    on:click|self={() => (showEditModal = false)}
    on:keydown={(e) => e.key === "Escape" && (showEditModal = false)}
  >
    <GlassCard className="w-full max-w-md p-6">
      <h2 class="text-lg font-semibold mb-4">Edit User</h2>
      <form class="space-y-4" on:submit={handleEditUser}>
        <GlossInput
          label="Name"
          placeholder="Full name"
          bind:value={editUserName}
          className="w-full"
        />
        <div>
          <GlossInput
            label="Email"
            value={editingUser.email}
            disabled
            className="w-full opacity-60"
          />
          <p class="text-xs text-[var(--text-tertiary)] mt-1 ml-1">
            Email cannot be changed
          </p>
        </div>
        <div>
          <label
            for="edit-user-role"
            class="block text-sm font-medium mb-1 ml-1 text-[var(--text-secondary)]"
            >Role</label
          >
          <div class="relative">
            <select
              id="edit-user-role"
              class="w-full bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-transparent focus:border-violet-500/50 rounded-xl px-4 py-2.5 outline-none transition-all"
              bind:value={editUserRole}
            >
              <option value="viewer">Viewer</option>
              <option value="author">Author</option>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <div class="flex items-center gap-2 pt-4">
          <LiquidButton
            type="button"
            variant="ghost"
            className="flex-1"
            on:click={() => (showEditModal = false)}
            disabled={isSubmitting}
          >
            Cancel
          </LiquidButton>
          <LiquidButton
            type="submit"
            variant="primary"
            className="flex-1"
            disabled={isSubmitting}
            loading={isSubmitting}
          >
            Save Changes
          </LiquidButton>
        </div>
      </form>
    </GlassCard>
  </div>
{/if}
