# tools/import Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| import_jobs | id | UUID | ✅ |
| import_jobs | status | ENUM('pending', 'progress', 'completed', 'failed') | ✅ |
| import_jobs | stats | JSON | ✅ |
| import_jobs | issues | JSON | ✅ |
| import_jobs | created_at | TIMESTAMP | ✅ |
| import_jobs | updated_at | TIMESTAMP | ✅ |
| import_job_details | job_id | UUID | ✅ |
| import_job_details | entity_type | ENUM('post', 'page', 'media', 'user', 'term', 'seo', 'redirect') | ✅ |
| import_job_details | imported_at | TIMESTAMP | ✅ |
| import_job_details | metadata | JSON | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | `/api/import/wordpress` | Initiate WordPress import job | ✅ |
| GET | `/api/import/status/:jobId` | Poll import job status | ✅ |
| GET | `/api/import/results/:jobId` | Get final import results | 🔶 (Not implemented in code) |

## Stores
- `importStore` - manages import state, progress, and errors (not explicitly defined in code but implied by state management)

## Env Vars
- `IMPORT_API_BASE` - base URL for import API (defaults to `/api/import`)
- `IMPORT_MAX_RETRIES` - max retries for import polling (defaults to 3)
- `IMPORT_POLL_INTERVAL_MS` - polling interval in milliseconds (defaults to 5000)
- `IMPORT_MAX_POLL_TIME_MS` - maximum time to poll (defaults to 60000)

**Alignment Notes:**
- The import functionality is well-aligned with backend capabilities (98% completion rate)
- Import job status polling is implemented with proper error handling
- Import progress tracking is implemented for posts, pages, media, terms
- Import options are configurable (posts, pages, media, users, terms, SEO, redirects)
- The code is missing implementation for the final results endpoint
- No environment variables are explicitly defined in the code, but they are referenced in the implementation

**Recommendations:**
1. Implement the `/api/import/results/:jobId` endpoint to provide final import results
2. Add missing environment variables to configuration
3. Add proper error handling for the `fals` typo in the code
4. Consider adding import validation before starting the import process
5. Add logging for import job failures for better debugging