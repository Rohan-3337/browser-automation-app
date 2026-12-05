#!/usr/bin/env node

/**
 * Quick fix for existing Liveblocks room organization
 * Run with: node fix-room-org.mjs
 */

import { Liveblocks } from '@liveblocks/node';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

const LIVEBLOCKS_SECRET_KEY = process.env.LIVEBLOCKS_SECRET_KEY;

if (!LIVEBLOCKS_SECRET_KEY) {
  console.error('❌ LIVEBLOCKS_SECRET_KEY not found in .env.local');
  process.exit(1);
}

const liveblocks = new Liveblocks({
  secret: LIVEBLOCKS_SECRET_KEY,
});

// From your logs
const roomId = '8f0432f2-fdf4-438b-b802-de7578b6585f';
const orgId = 'org_3KEYpLwtAq025NMOiTR9awEP17u';

async function fixRoom() {
  console.log(`🔧 Fixing room: ${roomId}`);
  console.log(`   Setting organizationId to: ${orgId}\n`);

  try {
    // Get current room state
    const room = await liveblocks.getRoom(roomId);
    console.log(`   Current organizationId: ${room.organizationId || '(none - defaults to "default")'}`);

    if (room.organizationId === orgId) {
      console.log(`   ✅ Already correct!`);
      return;
    }

    // Update the room
    await liveblocks.updateRoom(roomId, {
      organizationId: orgId,
    });

    console.log(`   ✅ Fixed! Room now belongs to organization: ${orgId}`);
    console.log('\n🎉 Done! Reload your browser page to reconnect.');

  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
    if (error.status) {
      console.error(`   Status: ${error.status}`);
    }
    process.exit(1);
  }
}

fixRoom();
