# Variables & Context

## Users
- **Admin**: `admin@ziro.com` / `password123`
- **New User**: `demo.user@ziro.click` (Role: Editor)

## Routes
- **Users**: `/admin/users`
- **Posts**: `/admin/posts`
- **Create Post**: `/admin/posts/new`
- **Public Blog**: `/blog`

## Selectors (Hint for Sentinel)
- **Add User Button**: `button[aria-label="Add User"]` (or check `admin/users/spec.md`)
- **Post Title Input**: `input[name="title"]`
- **Publish Button**: `button:has-text("Publish")`
