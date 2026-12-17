"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import {
  isSupabaseConfigured,
  type Profile,
  type UserRole,
} from "@gdi/supabase";

export {
  ALL_USER_ROLES,
  canAccessMasterOs,
  MASTER_OS_MODULE_ROLES,
  MASTER_OS_STAFF_ROLES,
  ROLE_LABELS,
} from "./roles";

export interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

export function useSupabaseAuth(): AuthState {
  const [state, setState] = useState<{
    user: User | null;
    profile: Profile | null;
    loading: boolean;
  }>({
    user: null,
    profile: null,
    loading: true,
  });

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setState({ user: null, profile: null, loading: false });
      return;
    }

    const supabase = createBrowserSupabaseClient();
    let mounted = true;

    async function loadProfile(user: User | null) {
      if (!user) {
        if (mounted) {
          setState({ user: null, profile: null, loading: false });
        }
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (mounted) {
        setState({
          user,
          profile: data ?? null,
          loading: false,
        });
      }
    }

    supabase.auth.getUser().then(({ data }) => {
      void loadProfile(data.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadProfile(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setState({ user: null, profile: null, loading: false });
  }, []);

  return {
    ...state,
    signOut,
  };
}
