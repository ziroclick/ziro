# Contributing to ZIRO CMS

## Code Standards

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Files | `kebab-case` | `user-profile.ts` |
| Classes | `PascalCase` | `UsersRepository` |
| Interfaces | `PascalCase` | `CreateUserInput` |
| Types | `PascalCase` | `PostStatus` |
| Functions | `camelCase` | `findById` |
| Variables | `camelCase` | `currentUser` |
| Constants | `SCREAMING_SNAKE_CASE` | `MAX_FILE_SIZE` |
| Database columns | `snake_case` | `created_at` |
| API routes | `kebab-case` | `/api/forgot-password` |
| Svelte components | `PascalCase` | `UserProfile.svelte` |

### File Organization

```
packages/
├── types/           # Shared TypeScript types
├── database/        # D1 repositories
└── api/             # Hono Workers API

apps/
├── admin/           # Admin SvelteKit app
└── web/             # Public SvelteKit app
```

### TypeScript

- Use strict mode
- All types centralized in `@ziro/types`
- Avoid `any` - use `unknown` if needed
- Use explicit return types for public functions
- Use `interface` for objects, `type` for unions

```typescript
// ✅ Good
import type { User, UserRole } from '@ziro/types';

async function findById(id: string): Promise<User | null> {
  // ...
}

// ❌ Bad
async function findById(id) {
  // ...
}
```

### Repository Pattern

All database operations go through Repository classes:

```typescript
// Structure
export interface CreateXxxInput { ... }
export interface UpdateXxxInput { ... }
export interface XxxFilters { ... }

export class XxxRepository {
  constructor(private db: D1Database) {}
  
  async create(input: CreateXxxInput): Promise<Xxx> { ... }
  async findById(id: string): Promise<Xxx | null> { ... }
  async list(filters?: XxxFilters, pagination?: PaginationParams): Promise<{ items: Xxx[]; meta: ApiMeta }> { ... }
  async update(id: string, input: UpdateXxxInput): Promise<Xxx | null> { ... }
  async delete(id: string): Promise<boolean> { ... }
}
```

### API Routes

Standard response format:

```typescript
// Success
return c.json({
  success: true,
  data: result,
  meta: { total, page, perPage, totalPages }
});

// Error
throw ApiError.notFound('Resource');
throw ApiError.badRequest('Validation message');
throw ApiError.unauthorized('Auth message');
throw ApiError.forbidden('Permission message');
```

### Svelte Components

- Use `$:` for reactive declarations
- Use stores from `$lib/stores`
- GLASS design system (macOS style)

```svelte
<script lang="ts">
  import { postsStore } from '$lib/stores';
  
  // Reactive
  $: posts = $postsStore.items;
  $: isLoading = $postsStore.loading;
</script>
```

### CSS/Tailwind

- Use Tailwind utility classes
- Use CSS variables for theming
- Mobile-first approach
- GLASS effect: `backdrop-blur-xl bg-white/80 dark:bg-gray-900/80`

### Multi-tenancy & Tenant Isolation

ZIRO uses a single database strategy with logical isolation.
- **Rules**: Every database query MUST include a `tenantId` filter.
- **Repository Pattern**: repositories must receive `tenantId` in their methods or constructor.
- **Safety**: Never perform a `SELECT` or `UPDATE` without a `WHERE tenant_id = ?` clause.

```typescript
// ✅ Good: Repository enforces tenant isolation
async findById(tenantId: string, id: string): Promise<Post | null> {
  return this.db.prepare('SELECT * FROM posts WHERE id = ? AND tenant_id = ?')
    .bind(id, tenantId)
    .first();
}
```

### Git Commits

Format: `type: description`

Types:
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code refactoring
- `docs`: Documentation
- `style`: Formatting
- `test`: Tests
- `chore`: Maintenance

```bash
git commit -m "feat: add password reset functionality"
git commit -m "fix: resolve auth token refresh issue"
git commit -m "docs: update API documentation"
```

## Project Structure

```
ziro/
├── apps/
│   ├── admin/                 # Admin UI (SvelteKit)
│   │   └── src/
│   │       ├── lib/
│   │       │   ├── api/       # API client
│   │       │   ├── components/ # UI components
│   │       │   └── stores/    # Svelte stores
│   │       └── routes/        # Pages
│   └── web/                   # Public site (SvelteKit)
├── packages/
│   ├── api/                   # Cloudflare Worker API
│   │   └── src/
│   │       ├── routes/        # Route handlers
│   │       └── middleware/    # Auth, error handling
│   ├── database/              # D1 operations
│   │   └── src/
│   │       ├── repositories/  # Repository classes
│   │       └── migrations/    # SQL migrations
│   └── types/                 # Shared TypeScript types
└── docs/                      # Documentation
```

## Development Workflow

```bash
# Install dependencies
pnpm install

# Start development
pnpm dev

# Type check
pnpm typecheck

# Lint
pnpm lint

# Format
pnpm format
```

## API Endpoints Reference

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout
- `POST /api/auth/forgot-password` - Request reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update profile
- `POST /api/auth/change-password` - Change password

### Posts
- `GET /api/posts` - List posts
- `GET /api/posts/:id` - Get post
- `GET /api/posts/slug/:slug` - Get by slug
- `POST /api/posts` - Create post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/bulk-delete` - Bulk delete
- `POST /api/posts/bulk-status` - Bulk status update

### Media
- `GET /api/media` - List media
- `GET /api/media/:id` - Get media
- `POST /api/media/upload` - Upload file
- `PUT /api/media/:id` - Update metadata
- `DELETE /api/media/:id` - Delete file

### Terms
- `GET /api/terms` - List terms
- `POST /api/terms` - Create term
- `PUT /api/terms/:id` - Update term
- `DELETE /api/terms/:id` - Delete term

### Comments
- `GET /api/comments` - List comments
- `POST /api/comments` - Create comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment
- `POST /api/comments/:id/approve` - Approve
- `POST /api/comments/:id/spam` - Mark spam

### Locales (i18n)
- `GET /api/locales` - List locales
- `POST /api/locales` - Add locale
- `PUT /api/locales/:id` - Update locale
- `DELETE /api/locales/:id` - Remove locale
- `POST /api/locales/:id/set-default` - Set default

### SaaS & Tenant Context
- `GET /api/tenant/me` - Get tenant details
- `GET /api/tenant/usage` - Get tenant usage metrics
- `POST /api/platform/signup` - SaaS Signup / Provisioning
- `GET /api/members` - List team members
- `POST /api/members` - Invite team member

### SEO
- `GET /sitemap.xml` - Dynamic sitemap
- `GET /robots.txt` - Dynamic robots.txt
- `GET /feed.xml` - RSS feed
