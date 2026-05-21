import mongoose from 'mongoose';

// MongoDB session storage schema
const sessionSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
  updatedAt: { type: Date, default: Date.now },
});

// Auto-expire sessions after 7 days of inactivity
sessionSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

const SessionModel = mongoose.model('BotSession', sessionSchema);

/**
 * Custom session middleware with MongoDB persistence.
 * Compatible with grammY — no external plugin needed.
 */
export async function setupSession(bot) {
  bot.use(async (ctx, next) => {
    const userId = ctx.from?.id;
    if (!userId) return next();

    const key = `session:${userId}`;

    // Load session from DB
    let doc = await SessionModel.findOne({ key });
    if (!doc) {
      doc = await SessionModel.create({
        key,
        data: {
          language: 'en',
          notifications: true,
          step: null,
          data: {},
        },
      });
    }

    // Attach session to context
    ctx.session = doc.data;

    // Run downstream middleware
    await next();

    // Persist session back to DB
    doc.data = ctx.session;
    doc.updatedAt = new Date();
    await doc.save();
  });
}
