import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    devotee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Devotee reference is required']
    },
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: [true, 'Temple reference is required']
    },
    darshanService: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DarshanService',
      required: [true, 'Darshan service reference is required']
    },
    darshanCategory: {
      type: String,
      required: true
    },
    darshanTitle: {
      type: String,
      required: true
    },
    pricePerTicket: {
      type: Number,
      required: true,
      min: 0
    },
    devoteeName: {
      type: String,
      required: [true, 'Devotee name is required'],
      trim: true
    },
    devoteePhone: {
      type: String,
      required: [true, 'Devotee phone number is required'],
      trim: true
    },
    devoteeEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    visitDate: {
      type: Date,
      required: [true, 'Visit date is required']
    },
    slotTiming: {
      type: String,
      required: true
    },
    ticketQuantity: {
      type: Number,
      required: [true, 'Ticket quantity is required'],
      min: [1, 'At least 1 ticket is required'],
      max: [20, 'Maximum 20 tickets per booking']
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Checked-In', 'Cancelled'],
      default: 'Confirmed'
    },
    qrData: {
      type: String,
      required: true
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

BookingSchema.index({ devotee: 1, createdAt: -1 });
BookingSchema.index({ temple: 1, visitDate: 1, status: 1 });
BookingSchema.index({ darshanService: 1, visitDate: 1, status: 1 });

export default mongoose.model('Booking', BookingSchema);
