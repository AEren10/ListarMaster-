import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabase';
import type { Service } from '../../types';

interface ServiceState {
  services: Service[];
  isLoading: boolean;
}

const initialState: ServiceState = { services: [], isLoading: false };

export const fetchServices = createAsyncThunk(
  'services/fetch',
  async (businessId: string) => {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('business_id', businessId)
      .eq('is_active', true)
      .order('created_at');
    if (error) throw error;
    return data as Service[];
  }
);

export const createService = createAsyncThunk(
  'services/create',
  async (payload: Partial<Service>) => {
    const { data, error } = await supabase
      .from('services')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data as Service;
  }
);

export const deleteService = createAsyncThunk(
  'services/delete',
  async (id: string) => {
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) throw error;
    return id;
  }
);

const serviceSlice = createSlice({
  name: 'services',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchServices.pending, (state) => { state.isLoading = true; })
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.services = action.payload;
        state.isLoading = false;
      })
      .addCase(fetchServices.rejected, (state) => { state.isLoading = false; })
      .addCase(createService.fulfilled, (state, action) => {
        state.services.push(action.payload);
      })
      .addCase(deleteService.fulfilled, (state, action) => {
        state.services = state.services.filter(s => s.id !== action.payload);
      });
  },
});

export default serviceSlice.reducer;
