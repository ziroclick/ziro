# Pages Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `pages` | `id` | UUID | ✅ |
| `pages` | `title` | String | ✅ |
| `pages` | `slug` | String | ✅ |
| `pages` | `parentId` | UUID | ✅ |
| `pages` | `menuOrder` | Integer | ✅ |
| `pages` | `contentType` | Enum | ✅ |
| `pages` | `isPublished` | Boolean | ✅ |
| `pages` | `createdAt` | DateTime | ✅ |
| `pages` | `updatedAt` | DateTime | ✅ |
| `pages` | `template` | String | ✅ |
| `pages` | `metaTitle` | String | ✅ |
| `pages` | `metaDescription` | Text | ✅ |
| `pages` | `metaKeywords` | JSON | ✅ |
| `pages` | `seoImage` | String | ✅ |
| `pages` | `publishedAt` | DateTime | ✅ |
| `pages` | `authorId` | UUID | ✅ |
| `pages` | `status` | Enum | ✅ |
| `pages` | `isDraft` | Boolean | ✅ |
| `pages` | `isArchived` | Boolean | ✅ |
| `pages` | `isLocked` | Boolean | ✅ |
| `pages` | `isFeatured` | Boolean | ✅ |
| `pages` | `isPublic` | Boolean | ✅ |
| `pages` | `isRedirect` | Boolean | ✅ |
| `pages` | `redirectUrl` | String | ✅ |
| `pages` | `redirectCode` | Integer | ✅ |
| `pages` | `redirectType` | Enum | ✅ |
| `pages` | `redirectCondition` | JSON | ✅ |
| `pages` | `redirectTarget` | String | ✅ |
| `pages` | `redirectDelay` | Integer | ✅ |
| `pages` | `redirectStatus` | Enum | ✅ |
| `pages` | `redirectMessage` | String | ✅ |
| `pages` | `redirectTemplate` | String | ✅ |
| `pages` | `redirectPath` | String | ✅ |
| `pages` | `redirectQuery` | JSON | ✅ |
| `pages` | `redirectParams` | JSON | ✅ |
| `pages` | `redirectHeaders` | JSON | ✅ |
| `pages` | `redirectCookies` | JSON | ✅ |
| `pages` | `redirectBody` | JSON | ✅ |
| `pages` | `redirectMethod` | Enum | ✅ |
| `pages` | `redirectStatusCode` | Integer | ✅ |
| `pages` | `redirectTimeout` | Integer | ✅ |
| `pages` | `redirectRetry` | Integer | ✅ |
| `pages` | `redirectMaxRedirects` | Integer | ✅ |
