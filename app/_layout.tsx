import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { store } from '../src/store';
import { useAppDispatch, useAppSelector } from '../src/hooks';
import { initializeAuth } from '../src/store/slices/authSlice';
import { supabase } from '../src/lib/supabase';
import { setUser, setSession } from '../src/store/slices/authSlice';
import { Colors } from '../src/theme';

function AuthGate() {
  const router   = useRouter();
  const segments = useSegments();
  const dispatch = useAppDispatch();
  const { user, isInitialized } = useAppSelector(s => s.auth);

  useEffect(() => {
    dispatch(initializeAuth());

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!session) {
        dispatch(setUser(null));
        dispatch(setSession(null));
      } else {
        // Only update from onAuthStateChange if Redux doesn't have a user yet
        const currentUser = store.getState().auth.user;
        if (!currentUser) {
          const { data: profile } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
          if (profile) {
            dispatch(setUser(profile));
            dispatch(setSession(session.access_token));
          }
        }
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const inAuth  = segments[0] === '(auth)';
    const inUser  = segments[0] === '(user)';
    const inBiz   = segments[0] === '(business)';
    const inAdmin = segments[0] === '(admin)';
    const inIndex = !segments[0] || segments[0] === 'index';

    if (!user) {
      if (!inAuth) router.replace('/(auth)/login');
    } else if (user.is_banned) {
      router.replace('/(auth)/banned');
    } else if (user.role === 'ADMIN') {
      if (!inAdmin) router.replace('/(admin)/dashboard');
    } else if (user.role === 'BUSINESS_OWNER') {
      if (!inBiz && !inUser) router.replace('/(business)/dashboard');
    } else {
      if (!inUser) router.replace('/(user)/home');
    }
  }, [user, isInitialized, segments]);

  return null;
}


function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <AuthGate />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index"      />
        <Stack.Screen name="(auth)"     />
        <Stack.Screen name="(user)"     />
        <Stack.Screen name="(business)" />
        <Stack.Screen name="(admin)"    />
      </Stack>
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <RootLayout />
    </Provider>
  );
}
