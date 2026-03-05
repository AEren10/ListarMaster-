import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabase';
import type { Review, ReviewReply } from '../../types';

interface ReviewState {
  reviews: Review[];
  isLoading: boolean;
}

const initialState: ReviewState = { reviews: [], isLoading: false };

export const fetchReviews = createAsyncThunk(
  'reviews/fetch',
  async (businessId: string) => {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, user:profiles(*), replies:review_replies(*, owner:profiles(*))')
      .eq('business_id', businessId)
      .eq('is_hidden', false)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Review[];
  }
);

export const createReview = createAsyncThunk(
  'reviews/create',
  async ({ businessId, userId, rating, content }: {
    businessId: string; userId: string; rating: number; content?: string;
  }) => {
    const { data, error } = await supabase
      .from('reviews')
      .insert({ business_id: businessId, user_id: userId, rating, content })
      .select('*, user:profiles(*)')
      .single();
    if (error) throw error;
    return data as Review;
  }
);

export const replyToReview = createAsyncThunk(
  'reviews/reply',
  async ({ reviewId, ownerId, content }: { reviewId: string; ownerId: string; content: string }) => {
    const { data, error } = await supabase
      .from('review_replies')
      .insert({ review_id: reviewId, owner_id: ownerId, content })
      .select('*, owner:profiles(*)')
      .single();
    if (error) throw error;
    return data as ReviewReply;
  }
);

const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReviews.pending, (state) => { state.isLoading = true; })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.reviews = action.payload;
        state.isLoading = false;
      })
      .addCase(createReview.fulfilled, (state, action) => {
        state.reviews.unshift(action.payload);
      })
      .addCase(replyToReview.fulfilled, (state, action) => {
        const review = state.reviews.find(r => r.id === action.payload.review_id);
        if (review) {
          if (!review.replies) review.replies = [];
          review.replies.push(action.payload);
        }
      });
  },
});

export default reviewSlice.reducer;
