import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

const GUEST_CART_KEY = 'lps_guest_cart';

const loadGuestCart = () => {
  try {
    const raw = sessionStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveGuestCart = (items) => {
  try {
    sessionStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
};

const computeGuestTotals = async (items, couponCode = '') => {
  if (!items.length) {
    return {
      mrpTotal: 0,
      subtotal: 0,
      productDiscount: 0,
      couponCode: '',
      couponDiscount: 0,
      deliveryCharge: 0,
      freeDeliveryThreshold: 499,
      taxRate: 5,
      taxAmount: 0,
      grandTotal: 0,
    };
  }
  const { data } = await api.post('/cart/preview', {
    items: items.map((i) => ({
      productId: i.product._id,
      quantity: i.quantity,
      selectedUnitLabel: i.selectedUnitLabel,
    })),
    couponCode,
  });
  return data.data;
};

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { getState }) => {
  const { user } = getState().auth;
  if (user) {
    const { data } = await api.get('/cart');
    return data.data;
  }
  const guestItems = loadGuestCart();
  const totals = await computeGuestTotals(guestItems);
  return { items: guestItems, couponCode: '', totals };
});

export const syncCartOnLogin = createAsyncThunk('cart/sync', async () => {
  const guestItems = loadGuestCart();
  if (guestItems.length > 0) {
    const { data } = await api.post('/cart/sync', {
      items: guestItems.map((i) => ({
        productId: i.product._id,
        quantity: i.quantity,
        selectedUnitLabel: i.selectedUnitLabel,
      })),
    });
    sessionStorage.removeItem(GUEST_CART_KEY);
    return data.data;
  }
  const { data } = await api.get('/cart');
  return data.data;
});

export const addToCart = createAsyncThunk(
  'cart/add',
  async ({ product, quantity = 1, selectedUnitLabel = '' }, { getState, rejectWithValue }) => {
    try {
      const { user } = getState().auth;
      const unitLabel = selectedUnitLabel || product.unitLabel;

      if (user) {
        const { data } = await api.post('/cart/items', {
          productId: product._id,
          quantity,
          selectedUnitLabel: unitLabel,
        });
        return data.data;
      }

      const current = [...getState().cart.items];
      const existingIdx = current.findIndex(
        (i) => i.product._id === product._id && i.selectedUnitLabel === unitLabel
      );
      if (existingIdx >= 0) {
        const nextQty = Number((current[existingIdx].quantity + quantity).toFixed(2));
        if (nextQty > product.stock) {
          throw new Error(`Only ${product.stock} left in stock.`);
        }
        current[existingIdx] = { ...current[existingIdx], quantity: nextQty };
      } else {
        if (quantity > product.stock) {
          throw new Error(`Only ${product.stock} left in stock.`);
        }
        current.push({
          _id: `${product._id}-${unitLabel}`,
          product,
          quantity: Number(quantity.toFixed(2)),
          selectedUnitLabel: unitLabel,
        });
      }
      saveGuestCart(current);
      const totals = await computeGuestTotals(current, getState().cart.couponCode);
      return { items: current, couponCode: totals.couponCode || '', totals };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateCartItemQuantity = createAsyncThunk(
  'cart/updateQty',
  async ({ itemId, quantity }, { getState, rejectWithValue }) => {
    try {
      const { user } = getState().auth;
      if (user) {
        const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
        return data.data;
      }
      let current = [...getState().cart.items];
      if (quantity <= 0) {
        current = current.filter((i) => i._id !== itemId);
      } else {
        current = current.map((i) =>
          i._id === itemId ? { ...i, quantity: Number(quantity.toFixed(2)) } : i
        );
      }
      saveGuestCart(current);
      const totals = await computeGuestTotals(current, getState().cart.couponCode);
      return { items: current, couponCode: totals.couponCode || '', totals };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const removeCartItem = createAsyncThunk(
  'cart/remove',
  async (itemId, { getState, rejectWithValue }) => {
    try {
      const { user } = getState().auth;
      if (user) {
        const { data } = await api.delete(`/cart/items/${itemId}`);
        return data.data;
      }
      const current = getState().cart.items.filter((i) => i._id !== itemId);
      saveGuestCart(current);
      const totals = await computeGuestTotals(current, getState().cart.couponCode);
      return { items: current, couponCode: totals.couponCode || '', totals };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const applyCartCoupon = createAsyncThunk(
  'cart/applyCoupon',
  async (code, { getState, rejectWithValue }) => {
    try {
      const { user } = getState().auth;
      if (user) {
        const { data } = await api.post('/cart/coupon', { code });
        return data.data;
      }
      const current = getState().cart.items;
      const totals = await computeGuestTotals(current, code);
      if (totals.couponError) throw new Error(totals.couponError);
      return { items: current, couponCode: totals.couponCode, totals };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const removeCartCoupon = createAsyncThunk(
  'cart/removeCoupon',
  async (_, { getState }) => {
    const { user } = getState().auth;
    if (user) {
      const { data } = await api.delete('/cart/coupon');
      return data.data;
    }
    const current = getState().cart.items;
    const totals = await computeGuestTotals(current, '');
    return { items: current, couponCode: '', totals };
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    couponCode: '',
    totals: {
      mrpTotal: 0,
      subtotal: 0,
      productDiscount: 0,
      couponDiscount: 0,
      deliveryCharge: 0,
      freeDeliveryThreshold: 499,
      taxRate: 5,
      taxAmount: 0,
      grandTotal: 0,
    },
    isDrawerOpen: false,
    loading: false,
  },
  reducers: {
    openCartDrawer: (state) => {
      state.isDrawerOpen = true;
    },
    closeCartDrawer: (state) => {
      state.isDrawerOpen = false;
    },
    resetCartState: (state) => {
      state.items = [];
      state.couponCode = '';
      state.totals = {
        mrpTotal: 0,
        subtotal: 0,
        productDiscount: 0,
        couponDiscount: 0,
        deliveryCharge: 0,
        freeDeliveryThreshold: 499,
        taxRate: 5,
        taxAmount: 0,
        grandTotal: 0,
      };
    },
  },
  extraReducers: (builder) => {
    const applyPayload = (state, action) => {
      state.loading = false;
      state.items = action.payload.items || [];
      state.couponCode = action.payload.couponCode || '';
      if (action.payload.totals) state.totals = action.payload.totals;
    };

    builder
      .addCase(fetchCart.fulfilled, applyPayload)
      .addCase(syncCartOnLogin.fulfilled, applyPayload)
      .addCase(addToCart.fulfilled, applyPayload)
      .addCase(updateCartItemQuantity.fulfilled, applyPayload)
      .addCase(removeCartItem.fulfilled, applyPayload)
      .addCase(applyCartCoupon.fulfilled, applyPayload)
      .addCase(removeCartCoupon.fulfilled, applyPayload);
  },
});

export const { openCartDrawer, closeCartDrawer, resetCartState } = cartSlice.actions;
export default cartSlice.reducer;
