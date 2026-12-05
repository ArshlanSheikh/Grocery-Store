import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchStoreBootstrap = createAsyncThunk('store/bootstrap', async () => {
  const [settingsRes, categoriesRes] = await Promise.all([
    api.get('/settings'),
    api.get('/categories'),
  ]);
  return {
    settings: settingsRes.data.data,
    categories: categoriesRes.data.data,
  };
});

const savedLocation = (() => {
  try {
    return JSON.parse(localStorage.getItem('lps_delivery_location')) || {
      city: 'Bengaluru',
      pincode: '560038',
      isServiceable: true,
    };
  } catch {
    return { city: 'Bengaluru', pincode: '560038', isServiceable: true };
  }
})();

const storeSlice = createSlice({
  name: 'store',
  initialState: {
    settings: {
      storeName: 'Low Price Store',
      tagline: 'Everything You Need, At Prices You Love.',
      announcementText:
        'Welcome Offer: Use code WELCOME20 for 20% OFF + Free Delivery on orders above ₹499!',
      freeDeliveryThreshold: 499,
      defaultDeliveryCharge: 30,
      taxRate: 5,
      currencySymbol: '₹',
      razorpayEnabled: true,
      codEnabled: true,
    },
    categories: [],
    location: savedLocation,
    loading: false,
  },
  reducers: {
    setDeliveryLocation: (state, action) => {
      state.location = action.payload;
      try {
        localStorage.setItem('lps_delivery_location', JSON.stringify(action.payload));
      } catch {
        // ignore
      }
    },
    updateSettingsLocal: (state, action) => {
      state.settings = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStoreBootstrap.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStoreBootstrap.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.settings) state.settings = action.payload.settings;
        if (action.payload.categories) state.categories = action.payload.categories;
      })
      .addCase(fetchStoreBootstrap.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { setDeliveryLocation, updateSettingsLocal } = storeSlice.actions;
export default storeSlice.reducer;
