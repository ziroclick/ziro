/**
 * Stores Index
 * Central export for all stores
 */

export { authStore, user, isAuthenticated, isAuthLoading } from './auth';
export { postsStore, posts, postsTotal, postsLoading, postsError } from './posts';
export { pagesStore, pages, pagesTotal, pagesLoading } from './pages';
export { mediaStore, mediaItems, mediaTotal, mediaLoading, mediaUploading, mediaUploadProgress } from './media';
export { usersStore } from './users';
export { categoriesStore, rootCategories } from './categories';
export { tagsStore } from './tags';
export { commentsStore, commentCounts } from './comments';
export { settingsStore, settings, settingsLoading } from './settings';
export { toastStore, toasts, addToast, removeToast } from './toast';
export { formsStore } from './forms';
export type { Form, FormField, FormSubmission } from './forms';
export { dashboardStore } from './dashboard';
export { socialStore, PLATFORM_SPECS, enabledPlatforms, connectedPlatforms, canPublish, totalWarnings } from './social';
export type { Platform, ConnectedAccount, MediaItem, PlatformPost, PublishResult } from './social';
export { platformStore } from './platform';
