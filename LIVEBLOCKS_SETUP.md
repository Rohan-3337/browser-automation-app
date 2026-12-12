# Liveblocks Installation Summary

## Steps Completed

1. **Installed Required Packages**
   - `@liveblocks/react`
   - `@liveblocks/node`

2. **Created Authentication Endpoint**
   - File: `app/api/liveblocks-auth/route.ts`
   - Uses ID token authentication with Clerk (or custom session)
   - Prepares session for user with user info (name, email, avatar)
   - Grants full access to room `my-room` (customize as needed)

3. **Updated Root Layout**
   - Wrapped application with `<LiveblocksProvider>`
   - Set `publicApiKey` from `NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY`
   - Set `authEndpoint` to `/api/liveblocks-auth`

## Required Environment Variables

Add the following to your `.env.local` file (DO NOT commit this file):

```
# Get these from your Liveblocks dashboard: https://liveblocks.io/dashboard
LIVEBLOCKS_SECRET_KEY=sk_your_secret_key_here
NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY=pk_your_public_key_here
```

## Important Notes

### Room ID
- Currently hardcoded to `'my-room'` in the auth endpoint
- In a real application, you should derive the room ID from:
  - Current workflow ID (from URL or context)
  - Organization ID
  - Or create rooms dynamically using `@liveblocks/node`

### User Authentication
- The auth endpoint uses `session.userInfo` from the request body
- Ensure your authentication system (e.g., Clerk) passes user info in the session
- Currently falls back to guest user if no session info is provided

### Permissions
- Grants `['*:write']` (full read & write access to room storage and presence)
- Adjust permissions based on your application's needs:
  ```javascript
  // Full read + write access to the room
  liveblocksSession.allow(roomId, ['*:write']);

  // Or read-only access
  liveblocksSession.allow(roomId, ['*:read']);
  ```

## Next Steps

1. Replace the hardcoded room ID with a dynamic one based on your application context
2. Implement proper user authentication flow to pass user info to the auth endpoint
3. Use Liveblocks hooks and components in your workflow canvas for realtime collaboration
4. Consider using `@liveblocks/react-flow` for multiplayer React Flow integration

## Useful Liveblocks Hooks
- `useOthers` - See other users' presence
- `useStorage` - Access shared room data (Yjs, etc.)
- `useMutation` - Optimistically update storage
- `useInboxNotifications` - Get notifications
- `useThreads` - Access comments and threads

## References
- Liveblocks Docs: https://liveblocks.io/docs
- Authentication Guide: https://liveblocks.io/docs/api-reference/authentication/id-token/nextjs
- React Flow Integration: https://liveblocks.io/docs/rooms/react-flow