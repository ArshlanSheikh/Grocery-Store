import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: { type: String, default: 'Low Price Store' },
    tagline: { type: String, default: 'Everything You Need, At Prices You Love.' },
    logo: { type: String, default: '' },
    email: { type: String, default: 'support@lowpricestore.in' },
    phone: { type: String, default: '+91 98765 43210' },
    whatsappNumber: { type: String, default: '+919876543210' },
    address: {
      type: String,
      default: '42 Market Yard Road, Indiranagar, Bengaluru, Karnataka 560038',
    },
    businessHours: { type: String, default: '7:00 AM - 10:30 PM (Daily)' },
    currency: { type: String, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    taxRate: { type: Number, default: 5, min: 0, max: 30 },
    defaultDeliveryCharge: { type: Number, default: 30, min: 0 },
    freeDeliveryThreshold: { type: Number, default: 499, min: 0 },
    serviceablePincodes: {
      type: [String],
      default: ['560001', '560034', '560038', '560047', '560071', '560095', '400001', '110001'],
    },
    razorpayEnabled: { type: Boolean, default: true },
    codEnabled: { type: Boolean, default: true },
    announcementText: {
      type: String,
      default: 'Welcome Offer: Use code WELCOME20 for 20% OFF + Free Delivery on orders above ₹499!',
    },
    socialLinks: {
      facebook: { type: String, default: 'https://facebook.com' },
      instagram: { type: String, default: 'https://instagram.com' },
      twitter: { type: String, default: 'https://twitter.com' },
      youtube: { type: String, default: 'https://youtube.com' },
    },
  },
  { timestamps: true }
);

const StoreSettings = mongoose.model('StoreSettings', storeSettingsSchema);
export default StoreSettings;
