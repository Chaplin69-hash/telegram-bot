// scripts/seed.js — Seed database with test data
import 'dotenv/config';
import { connectDB, disconnectDB } from '../src/services/database.js';
import { User } from '../src/models/User.js';

async function seed() {
  await connectDB();

  // Create admin user
  const adminId = parseInt(process.env.ADMIN_IDS?.split(',')[0]) || 0;

  if (adminId) {
    await User.findOneAndUpdate(
      { telegramId: adminId },
      {
        telegramId: adminId,
        firstName: 'Admin',
        isAdmin: true,
        language: 'en',
      },
      { upsert: true }
    );
    console.log(`✅ Admin user created: ${adminId}`);
  }

  // Create sample users
  const sampleUsers = [
    { telegramId: 111111111, firstName: 'Alice', username: 'alice', language: 'en' },
    { telegramId: 222222222, firstName: 'Bob', username: 'bob', language: 'en' },
    { telegramId: 333333333, firstName: 'Иван', username: 'ivan', language: 'ru' },
  ];

  for (const userData of sampleUsers) {
    await User.findOneAndUpdate(
      { telegramId: userData.telegramId },
      { ...userData, totalCommands: Math.floor(Math.random() * 50) },
      { upsert: true }
    );
  }

  console.log(`✅ Seeded ${sampleUsers.length} sample users`);

  await disconnectDB();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
