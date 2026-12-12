// Script to update room permissions for the current workflow room
import { Liveblocks } from '@liveblocks/node';
import dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY,
});

const roomId = '8f0432f2-fdf4-438b-b802-de7578b6585f';
const orgId = 'org_3KEYpLwtAq025NMOiTR9awEP17u';

try {
  console.log('Updating room permissions for room:', roomId);
  console.log('Organization ID:', orgId);

  const room = await liveblocks.updateRoom(roomId, {
    groupsAccesses: {
      [orgId]: ['room:write'],
    },
    defaultAccesses: [],
  });

  console.log('✓ Room permissions updated successfully!');
  console.log('Room:', JSON.stringify(room, null, 2));
} catch (error) {
  console.error('Error updating room:', error);
}
