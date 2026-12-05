import { auth, currentUser } from '@clerk/nextjs/server';
import { liveblocks } from '@/lib/liveblocks';

export async function POST(request: Request) {
  // Authenticate with Clerk
  const { userId, orgId } = await auth();

  console.log('[Liveblocks Auth] userId:', userId, 'orgId:', orgId);

  if (!userId) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Get user info from Clerk
  const user = await currentUser();

  if (!user) {
    return new Response('User not found', { status: 404 });
  }

  // Get the room from the request
  const { room } = await request.json();

  // Build groupIds array with organization ID for organization-scoped access
  const groupIds: string[] = [];
  if (orgId) {
    groupIds.push(orgId);
  }

  console.log('[Liveblocks Auth] groupIds:', groupIds, 'room:', room);

  // Identify the user with Liveblocks using ID tokens
  const { status, body } = await liveblocks.identifyUser(
    {
      userId: userId,
      groupIds: groupIds,
      organizationId: orgId,
    },
    {
      userInfo: {
        name: user.fullName ?? user.username ?? 'Anonymous',
        avatar: user.imageUrl,
      },
    }
  );

  return new Response(body, { status });
}