import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabase';
import type { AuthState, Profile } from '../../types';

const initialState: AuthState = {
  user: null,
  session: null,
  isLoading: false,
  isInitialized: false,
};

export const initializeAuth = createAsyncThunk('auth/initialize', async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { user: null, session: null };

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  return { user: profile as Profile | null, session: session.access_token };
});

async function fetchOrCreateProfile(userId: string, metadata?: Record<string, any>): Promise<Profile | null> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (profile) return profile as Profile;

  // Profile doesn't exist yet (trigger may not have fired) — create it
  const { data: created } = await supabase
    .from('profiles')
    .upsert({
      id: userId,
      full_name: metadata?.full_name ?? '',
      role: metadata?.role ?? 'USER',
    }, { onConflict: 'id' })
    .select()
    .single();

  return (created as Profile) ?? null;
}

export const signIn = createAsyncThunk(
  'auth/signIn',
  async ({ email, password }: { email: string; password: string }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const profile = await fetchOrCreateProfile(data.user.id, data.user.user_metadata);
    if (!profile) throw new Error('Profile could not be loaded. Please try again.');

    return { user: profile, session: data.session.access_token };
  }
);

export const signUp = createAsyncThunk(
  'auth/signUp',
  async ({ email, password, fullName, role }: {
    email: string; password: string; fullName: string; role?: 'USER' | 'BUSINESS_OWNER';
  }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role: role ?? 'USER' } },
    });
    if (error) throw error;
    if (!data.session) throw new Error('Registration succeeded but no session returned. Please sign in.');

    const profile = await fetchOrCreateProfile(data.user!.id, { full_name: fullName, role: role ?? 'USER' });
    if (!profile) throw new Error('Profile could not be created. Please try again.');

    return { user: profile, session: data.session.access_token };
  }
);

export const signOut = createAsyncThunk('auth/signOut', async () => {
  await supabase.auth.signOut();
});

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (updates: Partial<Profile>, { getState }) => {
    const state = getState() as { auth: AuthState };
    if (!state.auth.user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', state.auth.user.id)
      .select()
      .single();

    if (error) throw error;
    return data as Profile;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<Profile | null>) => {
      state.user = action.payload;
    },
    setSession: (state, action: PayloadAction<string | null>) => {
      state.session = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeAuth.pending, (state) => { state.isLoading = true; })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        // Don't overwrite user/session if signIn already set them (race condition guard)
        if (!state.user) {
          state.user = action.payload.user;
          state.session = action.payload.session;
        }
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(signIn.pending, (state) => { state.isLoading = true; })
      .addCase(signIn.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(signIn.rejected, (state) => { state.isLoading = false; })
      .addCase(signUp.pending, (state) => { state.isLoading = true; })
      .addCase(signUp.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(signUp.rejected, (state) => { state.isLoading = false; })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.session = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  },
});

export const { setUser, setSession } = authSlice.actions;
export default authSlice.reducer;
