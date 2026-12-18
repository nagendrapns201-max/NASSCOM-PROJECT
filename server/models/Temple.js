import mongoose from 'mongoose';

const TempleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Temple name is required'],
      trim: true
    },
    deity: {
      type: String,
      trim: true,
      default: ''
    },
    location: {
      type: String,
      required: [true, 'Temple address/location is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Temple description is required'],
      trim: true
    },
    timings: {
      type: String,
      trim: true,
      default: '05:00 AM - 09:00 PM'
    },
    contactPhone: {
      type: String,
      trim: true,
      default: ''
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    image: {
      type: String,
      default: '/uploads/default-temple.svg'
    },
    backdrop: {
      data: {
        type: Buffer,
        select: false
      },
      contentType: {
        type: String,
        default: ''
      }
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organizer reference is required']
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

TempleSchema.index({ organizer: 1 });
TempleSchema.index({ city: 1, state: 1 });
TempleSchema.index({
  name: 'text',
  location: 'text',
  city: 'text',
  state: 'text',
  deity: 'text',
  description: 'text'
});

export default mongoose.model('Temple', TempleSchema);
