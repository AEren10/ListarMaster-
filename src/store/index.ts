import { configureStore } from '@reduxjs/toolkit';
import authReducer    from './slices/authSlice';
import businessReducer from './slices/businessSlice';
import reviewReducer  from './slices/reviewSlice';
import serviceReducer from './slices/serviceSlice';

export const store = configureStore({
  reducer: {
    auth:     authReducer,
    business: businessReducer,
    reviews:  reviewReducer,
    services: serviceReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export type RootState   = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
