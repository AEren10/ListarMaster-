import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabase';
import type { Business, Category } from '../../types';

interface BusinessState {
  businesses: Business[];
  featured: Business[];
  categories: Category[];
  selectedBusiness: Business | null;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategory: string | null;
}

const initialState: BusinessState = {
  businesses: [],
  featured: [],
  categories: [],
  selectedBusiness: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedCategory: null,
};

export const fetchCategories = createAsyncThunk('business/fetchCategories', async () => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  if (error) throw error;
  return data as Category[];
});

export const fetchBusinesses = createAsyncThunk(
  'business/fetchBusinesses',
  async ({ query, categoryId, city }: { query?: string; categoryId?: string; city?: string } = {}) => {
    let q = supabase
      .from('businesses')
      .select('*, category:categories(*)')
      .eq('status', 'APPROVED');

    if (query) q = q.ilike('name', `%${query}%`);
    if (categoryId) q = q.eq('category_id', categoryId);
    if (city) q = q.ilike('city', `%${city}%`);

    q = q.order('is_featured', { ascending: false })
         .order('rating', { ascending: false })
         .limit(50);

    const { data, error } = await q;
    if (error) throw error;
    return data as Business[];
  }
);

export const fetchBusinessById = createAsyncThunk(
  'business/fetchById',
  async (id: string) => {
    const { data, error } = await supabase
      .from('businesses')
      .select('*, category:categories(*), owner:profiles(*)')
      .eq('id', id)
      .single();
    if (error) throw error;

    // increment view count (fire-and-forget, ignore errors)
    void supabase.rpc('increment_view_count', { business_id: id });
    return data as Business;
  }
);

export const fetchMyBusinesses = createAsyncThunk(
  'business/fetchMy',
  async (ownerId: string) => {
    const { data, error } = await supabase
      .from('businesses')
      .select('*, category:categories(*)')
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Business[];
  }
);

export const createBusiness = createAsyncThunk(
  'business/create',
  async (payload: Partial<Business>) => {
    const { data, error } = await supabase
      .from('businesses')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data as Business;
  }
);

export const updateBusiness = createAsyncThunk(
  'business/update',
  async ({ id, updates }: { id: string; updates: Partial<Business> }) => {
    const { data, error } = await supabase
      .from('businesses')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Business;
  }
);

const businessSlice = createSlice({
  name: 'business',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },
    clearSelectedBusiness: (state) => {
      state.selectedBusiness = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(fetchBusinesses.pending, (state) => {
        state.isLoading = true; state.error = null;
      })
      .addCase(fetchBusinesses.fulfilled, (state, action) => {
        state.businesses = action.payload;
        state.featured = action.payload.filter(b => b.is_featured);
        state.isLoading = false;
      })
      .addCase(fetchBusinesses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to fetch businesses';
      })
      .addCase(fetchBusinessById.fulfilled, (state, action) => {
        state.selectedBusiness = action.payload;
      })
      .addCase(fetchMyBusinesses.fulfilled, (state, action) => {
        state.businesses = action.payload;
      })
      .addCase(createBusiness.fulfilled, (state, action) => {
        state.businesses.unshift(action.payload);
      })
      .addCase(updateBusiness.fulfilled, (state, action) => {
        const idx = state.businesses.findIndex(b => b.id === action.payload.id);
        if (idx !== -1) state.businesses[idx] = action.payload;
        if (state.selectedBusiness?.id === action.payload.id) {
          state.selectedBusiness = action.payload;
        }
      });
  },
});

export const { setSearchQuery, setSelectedCategory, clearSelectedBusiness } = businessSlice.actions;
export default businessSlice.reducer;
