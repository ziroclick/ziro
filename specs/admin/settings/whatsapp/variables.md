# WhatsApp Settings | ZIRO CMS

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `settings` | `whatsapp_phone_number_id` | VARCHAR | ❌ Not implemented |
| `settings` | `whatsapp_waba_id` | VARCHAR | ❌ Not implemented |
| `settings` | `whatsapp_token` | VARCHAR | ❌ Not implemented |
| `settings` | `whatsapp_verify_token` | VARCHAR | ✅ Implemented (mocked) |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `POST` | `/settings/whatsapp` | Save WhatsApp configuration | ❌ Not implemented (mocked) |
| `GET` | `/settings/whatsapp` | Fetch current WhatsApp config | ❌ Not implemented (mocked) |

## Stores
- `toastStore` - manages toast notifications for user feedback

## Env Vars
- `WHATSAPP_WEBHOOK_URL` - base URL for Meta webhook (used in component)
- `WHATSAPP_VERIFY_TOKEN` - verify token for Meta webhook (used in component)
- `WHATSAPP_PHONE_NUMBER_ID` - optional, for storing phone number ID
- `WHATSAPP_WABA_ID` - optional, for storing WABA ID
- `WHATSAPP_TOKEN` - optional, for storing access token

---

## 🔴 Audit Findings: `settings/whatsapp`

**Status: ❌ Not Aligned**

### Issues Identified:
1. **Missing Backend Implementation**  
   - No actual API endpoint to save or fetch WhatsApp configuration
   - No database schema for storing WhatsApp settings (only mocked in frontend)

2. **Missing Environment Variables**  
   - `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_WABA_ID`, `WHATSAPP_TOKEN` are not defined in `.env` files
   - `WHATSAPP_VERIFY_TOKEN` is hardcoded in component (should be configurable via env)

3. **No Backend Validation**  
   - No validation on required fields (phone number ID, WABA ID, token)
   - No error handling for API failures

4. **Missing UI Feedback**  
   - No indication when config is successfully saved or failed
   - No validation for required fields

---

## ✅ Recommended Fixes

1. **Create Backend Endpoints**
   - `POST /settings/whatsapp` - Save WhatsApp config
   - `GET /settings/whatsapp` - Fetch current config
   - Add validation for required fields

2. **Add Database Schema**
   - Add columns to `settings` table:
     - `whatsapp_phone_number_id` (VARCHAR)
     - `whatsapp_waba_id` (VARCHAR)
     - `whatsapp_token` (VARCHAR)
     - `whatsapp_verify_token` (VARCHAR, default: "ziro-whatsapp-verify")

3. **Update Environment Variables**
   - Add required vars to `.env` files
   - Use `WHATSAPP_VERIFY_TOKEN` for verify token (instead of hardcoded)

4. **Add Frontend Validation**
   - Validate required fields before saving
   - Show error messages if fields are missing

5. **Add Loading States**
   - Show loading indicator when saving
   - Show success/error messages

---

## 📊 Feature Matrix Impact

| Area | Impact |
|------|--------|
| Backend Auth | 0 |
| Backend Content | 0 |
| Backend Media | 0 |
| Backend Terms | 0 |
| Backend Comments | 0 |
| Backend i18n | 0 |
| Backend SEO | 0 |
| **Backend Events** | 0 |
| **Backend Products** | 0 |
| **Backend Analytics** | 0 |
| **Backend Newsletter** | 0 |
| **Backend Social** | ✅ WhatsApp is part of Social Integration |
| Backend Search (Vectorize) | 0 |
| Backend Forms | 0 |
| Admin UI | ⚠️ Partially implemented (UI exists, but no backend) |
| Public Site | 0 |
| **TOTAL** | **0%** (Critical Missing Feature) |

---

## 🚨 Critical Risk

**WhatsApp integration is not functional** — users cannot configure or save WhatsApp settings. This is a **critical blocker** for any social integration or automation feature.

---

## ✅ Next Steps

1. ✅ Implement backend endpoints for WhatsApp config
2. ✅ Add database schema for WhatsApp settings
3. ✅ Define required environment variables
4. ✅ Add frontend validation and feedback
5. ✅ Update Feature Matrix to reflect progress

---

**Priority**: ⚠️ High  
**Risk Level**: Critical  
**Owner**: Backend + Frontend Team

---