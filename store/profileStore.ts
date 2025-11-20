import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Alert } from 'react-native';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  university?: string;
  degree?: string;
  student_id?: string;
  year?: number;
  avatar_url?: string;
}

interface ProfileState {
  profile: Profile | null;
  isLoading: boolean;
  fetchProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  isProfileComplete: () => boolean;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  isLoading: false,

  fetchProfile: async () => {
    set({ isLoading: true });
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
        set({ profile: null, isLoading: false });
        return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      console.error('Error fetching profile:', error);
    } else {
      set({ profile: data });
    }
    set({ isLoading: false });
  },

  updateProfile: async (updates) => {
    set({ isLoading: true });
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return;

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) {
      Alert.alert('Errore', 'Impossibile aggiornare il profilo');
      console.error(error);
    } else {
      // Refresh local state
      const { profile } = get();
      set({ profile: { ...profile, ...updates } as Profile });
      Alert.alert('Successo', 'Profilo aggiornato!');
    }
    set({ isLoading: false });
  },

  isProfileComplete: () => {
      const { profile } = get();
      if (!profile) return false;
      // Consider profile complete if full_name and university are set
      return !!(profile.full_name && profile.university);
  }
}));

