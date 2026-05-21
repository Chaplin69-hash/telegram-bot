import mongoose from 'mongoose';

const broadcastSchema = new mongoose.Schema(
  {
    message: { type: String, required: true },
    sentBy: { type: Number, required: true },
    totalRecipients: { type: Number, default: 0 },
    successCount: { type: Number, default: 0 },
    failCount: { type: Number, default: 0 },
    errors: [
      {
        userId: Number,
        error: String,
      },
    ],
    status: {
      type: String,
      enum: ['pending', 'running', 'completed', 'failed'],
      default: 'pending',
    },
    startedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export const Broadcast = mongoose.model('Broadcast', broadcastSchema);
