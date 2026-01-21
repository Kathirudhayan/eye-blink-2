import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName?: string) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
          }
        }
      });
      if (error) {
        console.error('Sign up error:', error);
      }
      return { error };
    } catch (err: any) {
      console.error('Sign up exception:', err);
      // Convert network errors to readable messages
      if (err?.message?.includes('fetch')) {
        return { error: { message: 'Network error: Unable to reach authentication service' } };
      }
      return { error: err };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        console.error('Sign in error:', error);
      }
      return { error };
    } catch (err: any) {
      console.error('Sign in exception:', err);
      // Convert network errors to readable messages
      if (err?.message?.includes('fetch')) {
        return { error: { message: 'Network error: Unable to reach authentication service' } };
      }
      return { error: err };
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  const sendPasswordResetOTP = async (email: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-password-reset-otp', {
        body: { email },
      });
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  };

  const verifyPasswordResetOTP = async (email: string, otp: string, newPassword: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('verify-password-reset-otp', {
        body: { email, otp, newPassword },
      });
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  };

  return {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    sendPasswordResetOTP,
    verifyPasswordResetOTP,
  };
};
