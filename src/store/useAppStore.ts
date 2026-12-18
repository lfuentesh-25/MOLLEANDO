import { useState, useEffect, useCallback } from 'react';
import { INITIAL_BUSINESSES, Business, BusinessCategory, MenuItem } from '../data/molleandoData';

export type ProfileMode = 'turista' | 'negocio';

export interface PendingAction {
  id: string;
  label: string;
  timestamp: string;
}

export interface MyBusinessProfile {
  name: string;
  category: BusinessCategory;
  address: string;
  zone: string;
  hours: string;
  description: string;
  hasParking: boolean;
  capacity: number;
  hasWifi: boolean;
  hasCardPayment: boolean;
  hasAccessibility: boolean;
  menu: MenuItem[];
  promoInfo: string;
  posts: { id: string; text: string; date: string }[];
}

export interface AppState {
  profile: ProfileMode;
  isOffline: boolean;
  xp: number;
  streakDays: number;
  visitedPlaces: string[];
  visitedBusinesses: string[];
  favorites: string[];
  pendingSync: PendingAction[];
  businesses: Business[];
  myBusiness: MyBusinessProfile;
}

const STORAGE_KEY = 'molleando_mvp_state_v2';

const DEFAULT_STATE: AppState = {
  profile: 'turista',
  isOffline: false,
  xp: 0,
  streakDays: 0,
  visitedPlaces: [],
  visitedBusinesses: [],
  favorites: [],
  pendingSync: [],
  businesses: INITIAL_BUSINESSES,
  myBusiness: {
    name: 'Cevichería El Puerto (Mi Negocio)',
    category: 'Restaurante',
    address: 'Calle Comercio 245, Mollendo',
    zone: 'Cercado · Barrio Tradicional',
    hours: 'Mar–Dom 11:00 – 17:00',
    description: 'Ceviche fresco y platos marinos tradicionales en el corazón del barrio.',
    hasParking: false,
    capacity: 45,
    hasWifi: true,
    hasCardPayment: true,
    hasAccessibility: true,
    menu: [
      { name: 'Ceviche clásico mollendino', price: 'S/ 28' },
      { name: 'Dúo marino + chicharrón', price: 'S/ 35' },
      { name: 'Jarra de chicha morada', price: 'S/ 12' },
    ],
    promoInfo: 'Menú marino familiar sábados y domingos (informativo, sin canje).',
    posts: [
      { id: 'p1', text: '¡Hoy tenemos pescado del día recién desembarcado en el muelle!', date: 'Hoy' },
    ],
  },
};

export function useAppStore() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...DEFAULT_STATE, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const setProfile = useCallback((profile: ProfileMode) => {
    setState(s => ({ ...s, profile }));
  }, []);

  const toggleOffline = useCallback(() => {
    setState(s => ({ ...s, isOffline: !s.isOffline }));
  }, []);

  const visitPlaceQR = useCallback((placeId: string, placeName: string, xpGain: number) => {
    setState(s => {
      const already = s.visitedPlaces.includes(placeId);
      const visitedPlaces = already ? s.visitedPlaces : [...s.visitedPlaces, placeId];
      const xp = already ? s.xp : s.xp + xpGain;
      const streakDays = s.streakDays === 0 ? 1 : s.streakDays;
      const pendingSync = s.isOffline
        ? [...s.pendingSync, { id: `${Date.now()}`, label: `Visita QR: ${placeName}`, timestamp: new Date().toLocaleTimeString() }]
        : s.pendingSync;
      return { ...s, visitedPlaces, xp, streakDays, pendingSync };
    });
  }, []);

  const rateBusinessQR = useCallback((businessId: string, rating: number, attention: number) => {
    setState(s => {
      const visitedBusinesses = s.visitedBusinesses.includes(businessId)
        ? s.visitedBusinesses
        : [...s.visitedBusinesses, businessId];
      const target = s.businesses.find(b => b.id === businessId);
      const businesses = s.businesses.map(b => {
        if (b.id !== businessId) return b;
        const n = b.reviewsCount + 1;
        return {
          ...b,
          reviewsCount: n,
          verifiedVisits: Math.min(30, b.verifiedVisits + 1),
          ratingAvg: Number(((b.ratingAvg * b.reviewsCount + rating) / n).toFixed(2)),
          attentionAvg: Number(((b.attentionAvg * b.reviewsCount + attention) / n).toFixed(2)),
        };
      });
      const streakDays = s.streakDays === 0 ? 1 : s.streakDays;
      const pendingSync = s.isOffline && target
        ? [...s.pendingSync, { id: `${Date.now()}`, label: `Valoración QR: ${target.name}`, timestamp: new Date().toLocaleTimeString() }]
        : s.pendingSync;
      return { ...s, visitedBusinesses, businesses, xp: s.xp + 60, streakDays, pendingSync };
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setState(s => ({
      ...s,
      favorites: s.favorites.includes(id) ? s.favorites.filter(x => x !== id) : [...s.favorites, id],
    }));
  }, []);

  const syncPending = useCallback(() => {
    setState(s => ({ ...s, isOffline: false, pendingSync: [] }));
  }, []);

  const updateMyBusiness = useCallback((patch: Partial<MyBusinessProfile>) => {
    setState(s => ({ ...s, myBusiness: { ...s.myBusiness, ...patch } }));
  }, []);

  const addMenuItem = useCallback((name: string, price: string) => {
    if (!name.trim() || !price.trim()) return;
    setState(s => ({
      ...s,
      myBusiness: {
        ...s.myBusiness,
        menu: [...s.myBusiness.menu, { name: name.trim(), price: price.trim() }],
      },
    }));
  }, []);

  const removeMenuItem = useCallback((idx: number) => {
    setState(s => ({
      ...s,
      myBusiness: {
        ...s.myBusiness,
        menu: s.myBusiness.menu.filter((_, i) => i !== idx),
      },
    }));
  }, []);

  const addBusinessPost = useCallback((text: string) => {
    if (!text.trim()) return;
    setState(s => ({
      ...s,
      myBusiness: {
        ...s.myBusiness,
        posts: [{ id: `${Date.now()}`, text: text.trim(), date: 'Ahora' }, ...s.myBusiness.posts],
      },
    }));
  }, []);

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  }, []);

  return {
    state,
    setProfile,
    toggleOffline,
    visitPlaceQR,
    rateBusinessQR,
    toggleFavorite,
    syncPending,
    updateMyBusiness,
    addMenuItem,
    removeMenuItem,
    addBusinessPost,
    resetDemo,
  };
}
