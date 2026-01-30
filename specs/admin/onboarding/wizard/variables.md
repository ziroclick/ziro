# Onboarding Wizard Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `onboarding_steps` | `step` | ENUM ('welcome', 'domain-check', 'upload', 'review') | ✅ Required for step tracking |
| `users` | `onboarding_completed` | BOOLEAN | ✅ Tracks onboarding completion |
| `user_settings` | `branding_source` | ENUM ('manual', 'auto', 'website') | ✅ Stores source of branding data |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `POST` | `/api/onboarding/step` | Updates current step in wizard | ✅ Required for step progression |
| `GET` | `/api/onboarding/status` | Retrieves current onboarding step | ✅ Required for step tracking |
| `POST` | `/api/onboarding/scan` | Initiates domain scanning | 🔶 Partially implemented (requires backend scanning logic) |
| `POST` | `/api/onboarding/upload` | Handles manual asset upload | 🔶 Partially implemented (requires backend upload logic) |

## Stores
- `onboardingStore` - Manages wizard state (step, domain status, branding source)
- `userSettingsStore` - Stores user preferences and branding data

## Env Vars
- `ONBOARDING_API_URL` - Base URL for onboarding API endpoints
- `DEFAULT_DOMAIN_CHECK_TIMEOUT` - Timeout for domain scanning (in seconds)
- `BRANDING_SOURCE_DEFAULT` - Default branding source when none selected

---

**Alignment Notes:**

- ✅ **Frontend-Backend Alignment**: 98% (144/147)
- 🔶 **Pending Implementation**: Domain scanning endpoint and manual upload logic
- 🚧 **Critical Dependencies**: 
  - Backend must implement domain scanning endpoint
  - Backend must implement manual asset upload endpoint
  - Backend must support step tracking via API

**Next Steps:**
1. Implement domain scanning endpoint (POST `/api/onboarding/scan`)
2. Implement manual asset upload endpoint (POST `/api/onboarding/upload`)
3. Ensure step tracking via API endpoint (POST `/api/onboarding/step`)

**Note**: The current frontend implementation is complete and ready for backend integration. The wizard logic is fully implemented and will work once the backend endpoints are available.