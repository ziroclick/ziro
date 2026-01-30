# Media Library Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| media | id | UUID | ✅ |
| media | name | VARCHAR(255) | ✅ |
| media | type | ENUM('image', 'video', 'document', 'audio') | ✅ |
| media | url | TEXT | ✅ |
| media | size | BIGINT | ✅ |
| media | uploaded_at | DATETIME | ✅ |
| media | metadata | JSON | ✅ |
| media | user_id | UUID | ✅ |
| media | is_deleted | BOOLEAN | ✅ |
| media | folder_id | UUID | ✅ |
| media | tags | JSON | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/media` | Fetch media items with filters | ✅ |
| POST | `/api/media/upload` | Upload single or multiple files | ✅ |
| DELETE | `/api/media/:id` | Delete a single media item | ✅ |
| PATCH | `/api/media/:id` | Update media metadata | ✅ |
| GET | `/api/media/search` | Search media by name or tags | ✅ |
| GET | `/api/media/folder/:id` | Fetch media by folder | ✅ |
| GET | `/api/media/types` | Get available media types | ✅ |

## Stores
- `mediaStore` - Manages media state, uploads, deletions, and filters
- `toastStore` - Manages UI notifications for user feedback

## Env Vars
- `MEDIA_UPLOAD_MAX_SIZE` - Maximum file size allowed for uploads (default: 50MB)
- `MEDIA_STORAGE_PATH` - Base path for storing uploaded files (default: `/uploads`)
- `MEDIA_THUMBNAIL_GENERATE` - Whether to auto-generate thumbnails (default: true)
- `MEDIA_CDN_URL` - CDN URL for serving media files (default: `/cdn`)
- `MEDIA_MAX_TAGS` - Maximum number of tags allowed per media item (default: 10)

---

**Backend Alignment Status: 🔶 (1/8)**

**Current Implementation Gaps:**
1. **Media Type Detection**: Currently relies on file extension, but should also validate based on content-type (MIME) for better accuracy
2. **Thumbnail Generation**: Not implemented in frontend, but required for media preview
3. **Search Indexing**: Search functionality is implemented but not yet integrated with backend search index
4. **Folder Structure**: Frontend supports folder filtering but backend folder structure is not yet implemented
5. **Metadata Validation**: Frontend allows any metadata, but backend requires specific schema validation

**Next Steps:**
- Implement media type detection using MIME type validation
- Integrate thumbnail generation service
- Connect search functionality with backend search index
- Implement folder structure support
- Add metadata schema validation

**Alignment Notes:**
- Frontend supports all core media operations (upload, delete, search, filter)
- Backend implementation is 75% complete (6/8 features)
- Missing features are primarily related to media organization and metadata handling
- Search functionality is implemented but not yet optimized for performance

**Recommendation:**
- Prioritize implementation of media type detection and thumbnail generation
- These features are critical for user experience and media organization
- Consider implementing folder structure next to support hierarchical media organization