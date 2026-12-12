// Quick script to delete a Liveblocks room
import { Liveblocks } from '@liveblocks/node';

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY,
});

const roomId = '298b68d8-229d-476a-b949-c245bb812423';

try {
  await liveblocks.deleteRoom(roomId);
  console.log(`✓ Deleted room: ${roomId}`);
} catch (error) {
  console.error('Error deleting room:', error);
}
