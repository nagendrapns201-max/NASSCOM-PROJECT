import mongoose from 'mongoose';

const DarshanServiceSchema = new mongoose.Schema(
  {
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: [true, 'Temple reference is required']
    },
    category: {
      type: String,
      required: [true, 'Darshan category is required'],
      enum: {
        values: ['Normal Darshan', 'VIP Darshan', 'Special Pooja', 'Abhishekam'],
        message: 'Invalid darshan category'
      }
    },
    title: {
      type: String,
      required: [true, 'Darshan title is required'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    price: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative']
    },
    slotTiming: {
      type: String,
      required: [true, 'Slot timing is required'],
      trim: true
    },
    capacityPerDay: {
      type: Number,
      required: [true, 'Daily capacity is required'],
      min: [1, 'Daily capacity must be at least 1'],
      default: 100
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

DarshanServiceSchema.index({ temple: 1, isActive: 1 });
DarshanServiceSchema.index({ temple: 1, category: 1 });

export default mongoose.model('DarshanService', DarshanServiceSchema);
