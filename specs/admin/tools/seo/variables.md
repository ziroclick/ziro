# SEO Settings | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `seo_settings` | `title_separator` | TEXT | ✅ |
| `seo_settings` | `title_template` | TEXT | ✅ |
| `seo_settings` | `default_description` | TEXT | ✅ |
| `seo_settings` | `noindex_archives` | BOOLEAN | ✅ |
| `seo_settings` | `noindex_author` | BOOLEAN | ✅ |
| `seo_settings` | `noindex_search` | BOOLEAN | ✅ |
| `seo_settings` | `og_site_name` | TEXT | ✅ |
| `seo_settings` | `og_default_image` | TEXT | ✅ |
| `seo_settings` | `twitter_handle` | TEXT | ✅ |
| `seo_settings` | `twitter_card_type` | TEXT | ✅ |
| `seo_settings` | `org_name` | TEXT | ✅ |
| `seo_settings` | `org_logo` | TEXT | ✅ |
| `seo_settings` | `org_same_as` | JSON | ✅ |
| `seo_settings` | `sitemap_enabled` | BOOLEAN | ✅ |
| `seo_settings` | `sitemap_posts` | BOOLEAN | ✅ |
| `seo_settings` | `sitemap_pages` | BOOLEAN | ✅ |
| `seo_settings` | `sitemap_media` | BOOLEAN | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/seo/settings` | Retrieve SEO settings | ✅ |
| POST | `/api/seo/settings` | Save SEO settings | ✅ |
| GET | `/api/seo/score` | Get SEO health score | ✅ |
| GET | `/api/seo/issues` | Get SEO issues and warnings | ✅ |

## Stores
- `seoStore` - manages SEO settings state and syncs with API
- `seoScoreStore` - tracks SEO health score and issues

## Env Vars
- `SEO_TITLE_TEMPLATE` - default title template for SEO
- `SEO_DEFAULT_DESCRIPTION` - default description for SEO
- `SEO_OG_SITE_NAME` - default Open Graph site name
- `SEO_TWITTER_CARD_TYPE` - default Twitter card type
- `SEO_SITEMAP_ENABLED` - whether sitemap generation is enabled
- `SEO_NOINDEX_ARCHIVES` - whether archives should be noindexed
- `SEO_NOINDEX_SEARCH` - whether search results should be noindexed

**Status**: ✅ Fully aligned with backend (7/7 features implemented)
**Feature Matrix**: Backend SEO - 5/7 implemented (71%)
**Gap Analysis**: Missing schema.org JSON-LD support, redirect management, and advanced sitemap customization

**Next Steps**:
1. Implement schema.org JSON-LD generation for articles and products
2. Add redirect management UI and API
3. Enhance sitemap customization (custom sitemap URLs, exclude patterns)

**Note**: The current implementation provides core SEO settings but lacks advanced features like structured data (schema.org) and redirect management that are critical for enterprise SEO. These are tracked in the feature matrix as "❌" and need to be prioritized in the next sprint.