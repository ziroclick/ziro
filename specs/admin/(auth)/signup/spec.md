# Signup Module — ZIRO CMS (Cloudflare WordPress Alternative)

## Visual Requirements
- [x] Layout: Clean, centered card with progress indicator
- [x] Components: Lucide icons, form inputs, progress bar, error messages
- [x] Styling: Glassmorphism card, gradient logo, accent colors, shadow effects

## Functional Requirements
- [x] Interactions: Step navigation, form validation, auto-generate slug
- [x] Data: API call to `/platform/signup`, JWT token auto-login
- [x] States: Loading, error, empty form, step transitions

## Module Status Compliance
- Current: ✅
- Implemented: Full signup flow with organization + user creation
- Missing: None (vs FEATURE_MATRIX — Backend Auth ✅ 9/9)

---

## ✅ Module Summary: `/auth/signup`

**Purpose**: Onboarding new users by creating an organization + admin account in one flow.

**Steps**:
1. **Organization Setup**  
   - Enter org name → auto-generates slug (e.g., `mycompany` → `mycompany`)
   - Slug can be manually edited
2. **User Account**  
   - Email (required)
   - 6-digit PIN (password) — enforced via regex
   - Optional username
3. **Submit**  
   - API POST to `/platform/signup`
   - On success: auto-login via JWT, redirect to `/welcome`

---

## 📦 Backend Integration

- **API Endpoint**: `/platform/signup`
- **Auth Middleware**: JWT tokens (access + refresh) auto-set in session
- **Data Stores**:  
  - User created with role: `admin`  
  - Organization linked to user  
  - Site metadata auto-generated
- **Validation**:  
  - Org name & slug required  
  - PIN must be 6 digits  
  - Email format validated implicitly by API

---

## 🚫 Edge Cases Handled

- ❌ Invalid PIN → “Password must be a 6-digit PIN”
- ❌ Missing fields → “Please fill in all required fields”
- ❌ API error → Generic “Signup failed. Please try again.”
- ❌ Already authenticated → Redirects to `/` (prevents duplicate signups)

---

## 📈 Feature Matrix Compliance

| Area | Feature | Status |
|------|---------|--------|
| **Backend Auth** | User Registration | ✅ |
| **Backend Auth** | Organization Creation | ✅ |
| **Backend Auth** | JWT Token Generation | ✅ |
| **Backend Auth** | Auto-login | ✅ |
| **Backend Auth** | PIN-based Password | ✅ |

> ✅ **100%** of Auth-related features implemented.  
> No gaps in FEATURE_MATRIX for this module.

---

## 📝 Notes for DevOps / QA

- **Slug Generation Logic**:  
  `orgName.toLowerCase().trim().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-")`  
  → Ensures valid D1 table slug format (no spaces, no special chars)

- **Redirect Logic**:  
  `goto("/welcome")` after successful signup  
  → Should be replaced with `/dashboard` or `/onboarding` if needed

- **Error Handling**:  
  All errors are shown in a persistent toast-style message  
  → Consider adding `toast` library for better UX

- **Security**:  
  - PIN enforced as 6-digit numeric → prevents weak passwords  
  - JWT tokens stored in `authStore` with refresh logic  
  - No password storage in frontend

---

## 📈 Next Steps (Feature Matrix)

- ✅ **All Auth features completed**  
- ⚙️ **Next: Connect Events/Products modules to Auth flow**  
- 📊 **Next: Add analytics tracking on signup** (optional)

---

## 📎 Suggested Improvements (Optional)

- Add “Back” button for Step 2 → Step 1  
- Add “Preview” of slug before submission  
- Add “Terms of Service” checkbox (if required by compliance)  
- Add “Forgot Password?” link on Step 2

---

✅ **Module Status: 100% Complete**  
✅ **Compliant with FEATURE_MATRIX**  
✅ **Ready for QA & Production Rollout**

---  
**Last Updated**: `2025-04-05`  
**Author**: ZIRO CMS Engineering Team