# tools/clone-design Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `design_analyses` | `url` | TEXT | ✅ |
| `design_analyses` | `site_name` | TEXT | ✅ |
| `design_analyses` | `colors` | JSON | ✅ |
| `design_analyses` | `fonts` | JSON | ✅ |
| `design_analyses` | `typography` | JSON | ✅ |
| `design_analyses` | `menu` | JSON | ✅ |
| `design_analyses` | `footer` | JSON | ✅ |
| `design_analyses` | `status` | TEXT | ✅ |
| `design_analyses` | `created_at` | DATETIME | ✅ |
| `design_analyses` | `updated_at` | DATETIME | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | `/api/tools/clone-design` | Analyze and extract design tokens from external website | 🔶 (Needs implementation) |
| GET | `/api/tools/clone-design/:id` | Retrieve design analysis by ID | 🔶 (Needs implementation) |
| DELETE | `/api/tools/clone-design/:id` | Delete design analysis | 🔶 (Needs implementation) |

## Stores
- `designStore` - Manages design analysis state and caching
- `cloneDesignStore` - Manages clone design workflow state

## Env Vars
- `NEXT_PUBLIC_ANALYZE_API_URL` - Base URL for design analysis API (defaults to `/api/tools/clone-design`)
- `NEXT_PUBLIC_PROXY_URL` - URL for proxying external requests (for CORS handling)
- `NEXT_PUBLIC_DESIGN_ANALYSIS_TIMEOUT` - Timeout in ms for design analysis (defaults to 30000)
- `NEXT_PUBLIC_DESIGN_ANALYSIS_MAX_RETRIES` - Max retries for failed analyses (defaults to 3)

---

## Audit Notes

**Backend Alignment Status: 🔶 (Partial Implementation)**

- **Feature Matrix**: Not tracked in current matrix (likely under "Backend Tools" or "Admin Tools")
- **Current Implementation**: Client-side extraction only (fallback for API failure)
- **Missing**: Backend API endpoint for design analysis
- **Recommended**: Implement `/api/tools/clone-design` endpoint to handle external website analysis
- **Dependencies**: 
  - Database table `design_analyses` (already exists)
  - CORS proxy for external requests
  - Design token schema matching frontend interface

**Next Steps:**
1. Implement `/api/tools/clone-design` endpoint
2. Add CORS proxy support
3. Add error handling for failed analyses
4. Add progress tracking for analysis
5. Add caching mechanism for design analyses

**Risk Level**: Medium
- Client-side extraction is limited and may not capture all design elements
- No backend validation of extracted design tokens
- No audit trail for design analyses

**Recommendation**: 
- Add unit tests for design analysis logic
- Add integration tests with real external websites
- Implement design token validation schema
- Add rate limiting to prevent abuse of analysis endpoint

**Current Status**: 
- Frontend implementation is complete (UI, state management, client-side fallback)
- Backend API is missing (needs implementation)
- Design token schema is defined (matches frontend interface)

**Alignment Score**: 50% (Frontend: 100%, Backend: 0%)

**Priority**: High
- This is a core feature for ZIRO CMS
- Needs backend implementation to be production-ready
- Client-side extraction is not sufficient for production use

**Suggested Implementation:**
```ts
// api/tools/clone-design.ts
import { RequestHandler } from "express";
import { analyzeWebsite } from "../services/designAnalysis";

export const cloneDesign: RequestHandler = async (req, res) => {
  try {
    const { url } = req.body;
    
    // Validate URL
    if (!url || !isValidUrl(url)) {
      return res.status(400).json({ error: "Invalid URL" });
    }

    // Extract design tokens
    const design = await analyzeWebsite(url);

    // Save to database
    const analysisId = await saveDesignAnalysis(design);

    res.status(200).json({
      success: true,
      analysisId,
      design
    });

  } catch (error) {
    console.error("Design analysis error:", error);
    res.status(500).json({ error: "Failed to analyze design" });
  }
};
```