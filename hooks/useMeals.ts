import { Meal, MealInsert, supabase } from '@/lib/supabase';
import { useCallback, useEffect, useState } from 'react';

export function useTodayMeals(userId: string | undefined) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTodayMeals = useCallback(async () => {
    if (!userId) {
      setMeals([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

      const { data, error: fetchError } = await supabase
        .from('meals')
        .select('*')
        .eq('user_id', userId)
        .gte('eaten_at', startOfDay)
        .lt('eaten_at', endOfDay)
        .order('eaten_at', { ascending: true });

      if (fetchError) throw fetchError;
      setMeals(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch meals');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchTodayMeals();
  }, [fetchTodayMeals]);

  return { meals, loading, error, refetch: fetchTodayMeals };
}

export function useMealHistory(userId: string | undefined, days = 30) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!userId) {
      setMeals([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const { data, error: fetchError } = await supabase
        .from('meals')
        .select('*')
        .eq('user_id', userId)
        .gte('eaten_at', cutoffDate.toISOString())
        .order('eaten_at', { ascending: false });

      if (fetchError) throw fetchError;
      setMeals(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch meal history');
    } finally {
      setLoading(false);
    }
  }, [userId, days]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return { meals, loading, error, refetch: fetchHistory };
}

export function useSuggestions(userId: string | undefined) {
  const [suggestions, setSuggestions] = useState<Array<Meal & { daysSince: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSuggestions = useCallback(async () => {
    if (!userId) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Get all meals from the past 6 months to find patterns
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const { data, error: fetchError } = await supabase
        .from('meals')
        .select('*')
        .eq('user_id', userId)
        .gte('eaten_at', sixMonthsAgo.toISOString())
        .order('eaten_at', { ascending: false });

      if (fetchError) throw fetchError;

      const mealsData = data || [];

      // Group by meal name and find the most recent occurrence
      const mealMap = new Map<string, Meal>();
      for (const meal of mealsData) {
        const normalizedName = meal.name.toLowerCase().trim();
        if (!mealMap.has(normalizedName)) {
          mealMap.set(normalizedName, meal);
        }
      }

      const now = new Date();
      const twoWeeksAgo = new Date();
      twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

      // Filter to meals not eaten in the last 2 weeks
      const suggestionsWithDays: Array<Meal & { daysSince: number }> = [];
      for (const meal of mealMap.values()) {
        const lastEaten = new Date(meal.eaten_at);
        if (lastEaten < twoWeeksAgo) {
          const daysSince = Math.floor(
            (now.getTime() - lastEaten.getTime()) / (1000 * 60 * 60 * 24)
          );
          suggestionsWithDays.push({ ...meal, daysSince });
        }
      }

      // Sort by days since (longest first = most "overdue")
      suggestionsWithDays.sort((a, b) => b.daysSince - a.daysSince);

      setSuggestions(suggestionsWithDays.slice(0, 20));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch suggestions');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchSuggestions();
  }, [fetchSuggestions]);

  return { suggestions, loading, error, refetch: fetchSuggestions };
}

export async function logMeal(meal: MealInsert): Promise<{ data: Meal | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('meals')
      .insert(meal)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to log meal',
    };
  }
}

export async function deleteMeal(mealId: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.from('meals').delete().eq('id', mealId);
    if (error) throw error;
    return { error: null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to delete meal' };
  }
}

export async function getMealById(mealId: string): Promise<{ data: Meal | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('meals')
      .select('*')
      .eq('id', mealId)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to fetch meal',
    };
  }
}
