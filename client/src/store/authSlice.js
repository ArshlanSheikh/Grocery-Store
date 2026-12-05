import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { getActivePortal, getTabToken, setTabToken } from '../api/axios';

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchMe',
  async (portalArg, { rejectWithValue }) => {
    const portal = portalArg || getActivePortal();
    const token = getTabToken(portal);
    if (!token) {
      return { user: null, portal };
    }
    try {
      const { data } = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return { user: data.data.user, portal };
    } catch (err) {
      setTabToken(null, portal);
      return rejectWithValue(err.message);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password, portal = 'customer' }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', { email, password, portal });
      const { user, token } = data.data;
      setTabToken(token, portal);
      return { user, portal };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', payload);
      const { user, token } = data.data;
      setTabToken(token, 'customer');
      return { user, portal: 'customer' };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async (portalArg) => {
  const portal = portalArg || getActivePortal();
  try {
    await api.post('/auth/logout', { portal });
  } catch {
    // ignore
  }
  setTabToken(null, portal);
  return portal;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    adminUser: null,
    loading: true,
    adminLoading: true,
    actionLoading: false,
    error: null,
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    setAdminUser: (state, action) => {
      state.adminUser = action.payload;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state, action) => {
        const portal = action.meta.arg || getActivePortal();
        if (portal === 'admin') state.adminLoading = true;
        else state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        const { user, portal } = action.payload;
        if (portal === 'admin') {
          state.adminLoading = false;
          state.adminUser = user;
        } else {
          state.loading = false;
          state.user = user;
        }
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        const portal = action.meta.arg || getActivePortal();
        if (portal === 'admin') {
          state.adminLoading = false;
          state.adminUser = null;
        } else {
          state.loading = false;
          state.user = null;
        }
      })
      .addCase(loginUser.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.actionLoading = false;
        const { user, portal } = action.payload;
        if (portal === 'admin') state.adminUser = user;
        else state.user = user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.user = action.payload.user;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state, action) => {
        const portal = action.payload;
        if (portal === 'admin') state.adminUser = null;
        else state.user = null;
      });
  },
});

export const { setUser, setAdminUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
