# Error Monitoring Setup

## Overview

Production error monitoring is critical for detecting and resolving issues quickly. This guide covers setup for Cloudflare Workers.

---

## Option 1: Cloudflare Workers Analytics (Recommended)

### Advantages
- ✅ Built-in, no external services
- ✅ Free tier included
- ✅ Real-time metrics
- ✅ No additional latency

### Setup

**1. Enable in Dashboard**:
- Go to https://dash.cloudflare.com
- Select your Worker
- Navigate to "Analytics" tab
- Enable "Analytics Engine"

**2. Add to Code**:
```typescript
// packages/api/src/index.ts

app.onError((err, c) => {
  const error = {
    message: err.message,
    stack: err.stack,
    path: c.req.path,
    method: c.req.method,
    timestamp: new Date().toISOString(),
    userId: c.get('userId'),
    organizationId: c.get('organizationId'),
  };

  // Log to Analytics Engine
  c.executionCtx.waitUntil(
    c.env.ANALYTICS?.writeDataPoint({
      blobs: [error.message, error.path],
      doubles: [1], // error count
      indexes: [error.path, error.method],
    })
  );

  console.error('Error:', error);

  return c.json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  }, 500);
});
```

**3. Query Analytics**:
```sql
-- View error rate
SELECT
  blob1 as error_message,
  blob2 as path,
  SUM(double1) as count
FROM ANALYTICS_DATASET
WHERE timestamp > NOW() - INTERVAL '1' HOUR
GROUP BY blob1, blob2
ORDER BY count DESC
LIMIT 10
```

---

## Option 2: Sentry for Cloudflare Workers

### Setup

**1. Install Sentry**:
```bash
npm install @sentry/cloudflare
```

**2. Initialize**:
```typescript
// packages/api/src/index.ts
import * as Sentry from '@sentry/cloudflare';

export default {
  async fetch(request, env, ctx) {
    return Sentry.withScope(async (scope) => {
      scope.setContext('environment', {
        worker: 'ziro-api',
        version: '0.1.0',
      });

      try {
        return await app.fetch(request, env, ctx);
      } catch (error) {
        Sentry.captureException(error);
        throw error;
      }
    });
  },
};

Sentry.init({
  dsn: env.SENTRY_DSN,
  environment: env.ENVIRONMENT,
  tracesSampleRate: 0.1, // 10% of requests
});
```

**3. Set Secret**:
```bash
wrangler secret put SENTRY_DSN --env production
```

---

## Option 3: Custom Logging to R2

### Implementation

```typescript
// packages/api/src/utils/errorLogger.ts

export async function logErrorToR2(
  r2: R2Bucket,
  error: Error,
  context: Record<string, any>
) {
  const timestamp = new Date().toISOString();
  const errorLog = {
    timestamp,
    message: error.message,
    stack: error.stack,
    context,
  };

  const key = `errors/${timestamp.split('T')[0]}/${Date.now()}.json`;
  
  await r2.put(key, JSON.stringify(errorLog, null, 2), {
    httpMetadata: {
      contentType: 'application/json',
    },
    customMetadata: {
      severity: 'error',
      service: 'ziro-api',
    },
  });
}

// Usage in error handler
app.onError(async (err, c) => {
  await logErrorToR2(c.env.R2, err, {
    path: c.req.path,
    method: c.req.method,
    userId: c.get('userId'),
  });

  return c.json({ error: 'Internal error' }, 500);
});
```

---

## Alerts Configuration

### Cloudflare Email Alerts

1. Go to Cloudflare Dashboard → Notifications
2. Create new notification:
   - **Type**: Worker error rate
   - **Threshold**: > 5 errors/minute
   - **Recipients**: dev-team@ziro.click

### Slack Integration

```typescript
async function sendSlackAlert(error: Error, context: any) {
  await fetch(process.env.SLACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: `🚨 Production Error`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Error*: ${error.message}\n*Path*: ${context.path}`,
          },
        },
      ],
    }),
  });
}
```

---

## Metrics to Monitor

### Critical Metrics

1. **Error Rate**: Errors per minute
   - Alert if > 10/min
2. **Response Time**: p99 latency
   -Alert if > 1000ms
3. **Success Rate**: % of 2xx responses
   - Alert if < 95%
4. **Rate Limit Hits**: 429 responses
   - Alert if > 100/min

### Dashboard Queries

```sql
-- Error rate by endpoint
SELECT
  path,
  COUNT(*) as errors,
  COUNT(*) / 60.0 as errors_per_minute
FROM logs
WHERE status >= 500
  AND timestamp > NOW() - INTERVAL '1' HOUR
GROUP BY path
ORDER BY errors DESC;

-- Slow queries
SELECT
  path,
  AVG(duration_ms) as avg_ms,
  MAX(duration_ms) as max_ms
FROM logs
WHERE timestamp > NOW() - INTERVAL '1' HOUR
GROUP BY path
HAVING avg_ms > 500
ORDER BY avg_ms DESC;
```

---

## Incident Response

### When Alert Fires

1. **Check Dashboard**: View recent errors
2. **Identify Pattern**: Specific endpoint? User? Org?
3. **Check Recent Deployments**: Was there a recent change?
4. **Rollback if Needed**: `wrangler rollback <deployment-id>`
5. **Fix & Deploy**: Address root cause
6. **Post-Mortem**: Document in `/docs/incidents/`

---

## Recommended: Cloudflare Analytics

For ZIRO, use **Cloudflare Workers Analytics** because:
- ✅ Zero cost
- ✅ Built-in to platform
- ✅ Good enough for MVP
- ✅ Upgrade to Sentry later if needed

**Action**: Enable in dashboard and add data points to error handler.
