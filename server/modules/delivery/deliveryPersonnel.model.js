import mongoose from 'mongoose';

const deliveryPersonnelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    vehicleType: {
      type: String,
      enum: ['Bike', 'Scooter', 'Van', 'Cycle'],
      default: 'Bike',
    },
    vehicleNumber: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['available', 'busy', 'inactive'],
      default: 'available',
      index: true,
    },
    assignedOrdersCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

const DeliveryPersonnel = mongoose.model('DeliveryPersonnel', deliveryPersonnelSchema);
export default DeliveryPersonnel;
