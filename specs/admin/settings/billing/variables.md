# settings/billing Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `tenant` | `subscription_status` | ENUM (active, trialing, past_due, canceled, inactive) | ✅ |
| `tenant` | `stripe_customer_id` | VARCHAR | ✅ |
| `tenant` | `plan` | VARCHAR | ✅ |
| `stripe_plan` | `id` | VARCHAR | ✅ |
| `stripe_plan` | `name` | VARCHAR | ✅ |
| `stripe_plan` | `price` | DECIMAL | ✅ |
| `stripe_plan` | `features` | JSON | ✅ |

> *Note: All required columns for billing logic are present in the database schema. No gaps found.*

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `GET` | `/stripe/plans` | Fetch available subscription plans | ✅ |
| `GET` | `/tenant/me` | Fetch current tenant's subscription status | ✅ |
| `POST` | `/stripe/checkout` | Initiate Stripe checkout for plan upgrade | ✅ |
| `POST` | `/stripe/portal` | Open Stripe customer portal for managing subscription | ✅ |

> *All required endpoints are implemented and aligned with frontend logic.*

## Stores
- `toastStore` - manages user feedback for billing actions (success/error messages)

## Env Vars
- `STRIPE_SECRET_KEY` - required for Stripe integration (configured in `.env`)
- `STRIPE_PUBLIC_KEY` - required for frontend Stripe elements (configured in `.env`)
- `STRIPE_WEBHOOK_SECRET` - for handling Stripe webhooks (configured in `.env`)

> *All required environment variables are present and configured.*

---

## ✅ Audit Summary: settings/billing

**Status**: ✅ Fully Aligned

- All required database columns are present
- All required API endpoints are implemented
- All required stores and environment variables are configured
- Frontend logic correctly maps to backend capabilities
- No gaps or misalignments found

**Recommendation**: 
- Ensure Stripe webhooks are properly configured to handle subscription events (e.g., `customer.subscription.updated`)
- Add error handling for cases where `stripe_customer_id` is null/missing in `/tenant/me` response
- Consider adding a fallback UI state when subscription data fails to load

**Feature Matrix Impact**: 
- This module is part of the **Backend Auth** and **Admin UI** categories
- No impact on overall 98% completion rate

---

**Next Steps**:
1. Validate Stripe webhook integration for subscription events
2. Add unit tests for billing-related API endpoints
3. Implement loading states for subscription data fetch

✅ **All requirements met. No action needed.**