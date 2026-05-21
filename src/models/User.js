import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    telegramId: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    username: { type: String, default: null },
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    language: { type: String, default: 'en', enum: ['en', 'ru'] },
    isBot: { type: Boolean, default: false },
    isBanned: { type: Boolean, default: false },
    banReason: { type: String, default: '' },
    isAdmin: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
    notifications: { type: Boolean, default: true },
    totalCommands: { type: Number, default: 0 },
    lastActive: { type: Date, default: Date.now },
    firstSeen: { type: Date, default: Date.now },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Indexes for common queries
userSchema.index({ isBanned: 1 });
userSchema.index({ isAdmin: 1 });
userSchema.index({ lastActive: -1 });
userSchema.index({ createdAt: -1 });

// Virtual for full name
userSchema.virtual('fullName').get(function () {
  return [this.firstName, this.lastName].filter(Boolean).join(' ');
});

// Update last active on save
userSchema.pre('save', function (next) {
  this.lastActive = new Date();
  next();
});

// Static: find or create user from Telegram context
userSchema.statics.findOrCreate = async function (ctx) {
  const from = ctx.from;
  if (!from) return null;

  let user = await this.findOne({ telegramId: from.id });

  if (!user) {
    user = await this.create({
      telegramId: from.id,
      username: from.username || null,
      firstName: from.first_name || '',
      lastName: from.last_name || '',
      isBot: from.is_bot || false,
    });
  } else {
    // Update profile info on each interaction
    user.username = from.username || user.username;
    user.firstName = from.first_name || user.firstName;
    user.lastName = from.last_name || user.lastName;
    user.totalCommands += 1;
    await user.save();
  }

  return user;
};

// Static: get user stats
userSchema.statics.getStats = async function () {
  const [total, active, banned, admins, premium] = await Promise.all([
    this.countDocuments(),
    this.countDocuments({ lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
    this.countDocuments({ isBanned: true }),
    this.countDocuments({ isAdmin: true }),
    this.countDocuments({ isPremium: true }),
  ]);

  return { total, active, banned, admins, premium };
};

export const User = mongoose.model('User', userSchema);
