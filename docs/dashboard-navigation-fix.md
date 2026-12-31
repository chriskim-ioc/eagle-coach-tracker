# Dashboard Navigation Fix

## Issue
The "Go to Dashboard" button on the home page was not working. Users could only access the dashboard by directly entering the URL.

## Root Cause
The HomeView was trying to navigate to a route named `app-home`, but the actual route name in the router configuration is `dashboard`.

## Fix Applied
Updated the HomeView to use the correct route name `dashboard` instead of `app-home`.

## Changes Made

### File: `web/src/views/HomeView.vue`

1. **Updated `handleSignIn` function:**
   - Changed: `router.push({ name: 'app-home' })`
   - To: `router.push({ name: 'dashboard' })`

2. **Updated "Go to Dashboard" button:**
   - Changed: `@click="router.push({ name: 'app-home' })"`
   - To: `@click="router.push({ name: 'dashboard' })"`

## Router Configuration

The dashboard route is defined as:
```typescript
{
  path: '',
  name: 'dashboard',
  component: () => import('../views/AppHomeView.vue'),
  meta: { requiresCoach: true, title: 'Dashboard' },
}
```

This is a child route under the `/app` parent route, so the full path is `/app`.

## What Works Now

- ✅ "Go to Dashboard" button navigates to `/app` (the dashboard)
- ✅ Sign-in flow redirects to the dashboard after successful authentication
- ✅ Users can access the dashboard from the home page

## Testing

✅ All linting passes  
✅ All type checking passes  
✅ All tests pass (55 web tests, 37 functions tests, 54 shared tests)  

## How to Verify

1. Go to the home page (`/`)
2. Sign in with Google
3. Should be redirected to the dashboard (`/app`)
4. Or click the "Go to Dashboard" button
5. Should navigate to `/app`

## Conclusion

The dashboard navigation is now fixed. Users can successfully navigate to the dashboard from the home page using the "Go to Dashboard" button or through the sign-in flow.

No more broken navigation! 🎉