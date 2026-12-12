import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  // Authenticate the requesting user
  const { userId, orgId } = await auth();

  if (!userId) {
    return new Response('Unauthorized', { status: 401 });
  }

  if (!orgId) {
    return new Response('Organization required', { status: 403 });
  }

  // Parse request body
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  const { userIds } = body;

  if (!Array.isArray(userIds)) {
    return new Response('userIds must be an array', { status: 400 });
  }

  // Get Clerk client
  const client = await clerkClient();

  // Resolve users from Clerk in parallel
  const usersPromises = userIds.map(async (id: string) => {
    try {
      const user = await client.users.getUser(id);

      return {
        name: user.fullName ?? user.username ?? user.firstName ?? 'Unknown',
        avatar: user.imageUrl,
      };
    } catch {
      // Return null for users that don't exist or can't be accessed
      return null;
    }
  });

  const users = await Promise.all(usersPromises);

  return new Response(JSON.stringify(users), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
