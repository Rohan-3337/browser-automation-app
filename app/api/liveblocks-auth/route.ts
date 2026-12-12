import { auth, clerkClient } from '@clerk/nextjs/server';
import { liveblocks } from '@/lib/liveblocks';

export async function POST(request: Request) {
  // Authenticate with Clerk
  const { userId, orgId } = await auth();

  if (!userId) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Build groupIds array with organization ID for organization-scoped access
  const groupIds: string[] = [];
  if (orgId) {
    groupIds.push(orgId);
  }

  // Get the room from the request
  const { room } = await request.json();

  console.log('[Liveblocks Auth] userId:', userId, 'orgId:', orgId);
  console.log('[Liveblocks Auth] groupIds:', groupIds, 'room:', room);

  // Identify the user with Liveblocks using ID tokens
  // userInfo is optional and can be resolved later via resolveUsers
  const { status, body } = await liveblocks.identifyUser(
    {
      userId: userId,
      groupIds: groupIds,
      organizationId: orgId,
    },
    {
      userInfo: {
        name: userId, // Use userId as fallback - resolveUsers will fetch the real name
      },
    }
  );

  return new Response(body, { status });
}
