import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { getState }) => {
  const { user } = getState().auth;
  if (!user) return [];
  const { data } = await api.get('/wishlist');
  return data.data;
});

export const toggleWishlistItem = createAsyncThunk(
  'wishlist/toggle',
  async (productId, { getState, rejectWithValue }) => {
    const { user } = getState().auth;
    if (!user) {
      return rejectWithValue('Please sign in to save items to your wishlist.');
    }
    try {
      const { data } = await api.post(`/wishlist/toggle/${productId}`);
      return data.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    products: [],
    loading: false,
  },
  reducers: {
    clearWishlistState: (state) => {
      state.products = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.products = action.payload || [];
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        state.products = action.payload.products || [];
      });
  },
});

export const { clearWishlistState } = wishlistSlice.actions;
export default wishlistSlice.reducer;
