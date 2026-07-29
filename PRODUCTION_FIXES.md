# Production Fixes - ignoustudyguide.com

## Issues Fixed

### 1. Database Connection Timeouts (CRITICAL)
**Error**: `Connection terminated due to connection timeout`
**Affected Routes**: 
- `/api/analytics/visit`
- `/api/materials`
- `/api/materials/ai-imported`
- Material page metadata generation

**Root Causes**:
- Connection pool size too small (5 connections)
- Connection timeout too aggressive (8 seconds)
- **MAJOR**: Migrations were running on every single database query, causing extreme overhead and connection exhaustion

**Fixes Applied**:
```javascript
// Before: Pool size = 5, timeout = 8s, migration per query
// After: Pool size = 20, timeout = 30s, migration once at startup

PG_POOL_MAX: 20 (configurable)
PG_POOL_MIN: 2 (new, maintains warm connections)
PG_QUERY_TIMEOUT_MS: 30000 (was 8000)
PG_IDLE_TIMEOUT_MS: 60000 (new, prevents connection accumulation)
```

### 2. Google Login Failures
**Error**: `Google account could not be saved`
**Route**: `/api/auth/google/callback` (307 redirects)

**Root Causes**:
- Overly complex single query trying to find user by google_sub OR email
- Silent error handling with `queryOptional` swallowing database errors
- No retry logic for transient failures

**Fixes Applied**:
- Split into two separate queries (google_sub first, then email lookup)
- Added explicit error handling and logging
- Added retry logic with exponential backoff (100ms → 300ms → 900ms)
- Better error propagation to detect actual failures vs silent failures

## Configuration Changes

Update your production environment variables:

```bash
# Database Connection Pool (add/update these)
PG_POOL_MAX=20                    # Increased from default 5
PG_POOL_MIN=2                     # New: maintains warm connections
PG_QUERY_TIMEOUT_MS=30000         # Increased from 8000
PG_IDLE_TIMEOUT_MS=60000          # New: prevents idle accumulation
```

## Expected Improvements

1. **Database Connection Stability**: Connection timeouts should be eliminated
2. **Query Performance**: Removing per-query migrations adds ~50-100ms back to each request
3. **Google Login**: Success rate should improve significantly
4. **Resource Utilization**: Better connection reuse with warm pool minimum

## Monitoring

Monitor these metrics to verify the fixes:

```
✅ Database connection timeouts (should be 0)
✅ Google login success rate
✅ API response times (should improve)
✅ Active database connections (should stay <20)
```

## Files Modified

- `lib/db.ts` - Connection pool configuration and migration timing
- `lib/users.ts` - Google user upsert logic
- `app/api/auth/google/callback/route.ts` - Retry logic and error handling

## Rollback Plan

If needed, revert to the previous commit:
```bash
git revert f313bbb
```

This will restore the old connection pool settings but will NOT fix the underlying issues.
