import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: Number,
      required: true,
      index: true,
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    provider: {
      type: String,
      enum: ['stripe', 'telegram_stars'],
      required: true,
    },
    amount: { type: Number, required: true },
    currency: { type: String, required: true, uppercase: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    stripeSessionId: { type: String, default: null },
    telegramPaymentChargeId: { type: String, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

paymentSchema.index({ status: 1 });
paymentSchema.index({ createdAt: -1 });

paymentSchema.statics.getTotalRevenue = async function () {
  const result = await this.aggregate([
    { $match: { status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);
  return result[0] || { total: 0, count: 0 };
};

export const Payment = mongoose.model('Payment', paymentSchema);
