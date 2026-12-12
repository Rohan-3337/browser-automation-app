// Script to update room permissions for existing Liveblocks room
import { Liveblocks } from '@liveblocks/node';
import dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY,
});

const roomId = '298b68d8-229d-476a-b949-c245bb812423';
const orgId = 'org_3KEYpLwtAq025NMOiTR9awEP17u';

try {
  console.log('Updating room permissions...');

  const room = await liveblocks.updateRoom(roomId, {
    groupsAccesses: {
      [orgId]: ['room:write'],
    },
    defaultAccesses: [],
  });

  console.log('✓ Room permissions updated successfully!');
  console.log('Room:', room);
} catch (error) {
  console.error('Error updating room:', error);
}
