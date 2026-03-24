'use client';

import { useUser as useClerkUser } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';

export interface UserPreferences {
  dietaryRestrictions: string[];
  preferredCuisines: string[];
  allergies: string[];
  preferredDifficulty?: 'fácil' | 'medio' | 'difícil';
  maxPrepTime?: number;
  favoriteCategories?: string[];
  preferredOrigins?: string[];
  spiceTolerance?: 'bajo' | 'medio' | 'alto';
}

export interface UserData {
  _id: string;
  clerkId: string;
  email: string;
  name: string;
  avatar?: string;
  preferences?: UserPreferences;
  createdAt: number;
  updatedAt: number;
}

export function useUser() {
  const { user: clerkUser, isLoaded: clerkLoaded, isSignedIn } = useClerkUser();
  
  // Fetch user data from Convex
  const userData = useQuery(
    api.users.getByClerkId,
    clerkUser?.id ? { clerkId: clerkUser.id } : 'skip'
  );

  return {
    // Clerk user data
    clerkUser,
    isLoaded: clerkLoaded,
    isSignedIn,
    
    // Convex user data
    user: userData as UserData | undefined | null,
    userId: userData?._id,
    
    // Helper properties
    email: clerkUser?.primaryEmailAddress?.emailAddress,
    name: clerkUser?.fullName || clerkUser?.firstName,
    avatar: clerkUser?.imageUrl,
    
    // Preferences
    preferences: userData?.preferences,
  };
}
