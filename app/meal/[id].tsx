import { deleteMeal, getMealById } from '@/hooks/useMeals';
import { Meal } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MealDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [meal, setMeal] = useState<Meal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    getMealById(id).then(({ data, error }) => {
      if (error) {
        setError(error);
      } else {
        setMeal(data);
      }
      setLoading(false);
    });
  }, [id]);

  const handleDelete = () => {
    if (!meal) return;

    Alert.alert(
      'Delete Meal',
      `Are you sure you want to delete "${meal.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const { error } = await deleteMeal(meal.id);
            if (error) {
              Alert.alert('Error', error);
            } else {
              router.back();
            }
          },
        },
      ]
    );
  };

  const handleLogAgain = () => {
    if (!meal) return;
    router.push({
      pathname: '/meal/log',
      params: {
        prefillName: meal.name,
        prefillType: meal.meal_type,
        prefillIngredients: meal.ingredients?.join(', ') ?? '',
        prefillNotes: meal.notes ?? '',
      },
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.navBar}>
          <TouchableOpacity style={styles.navButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#1C1C1E" />
          </TouchableOpacity>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator color="#FF6B35" size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !meal) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.navBar}>
          <TouchableOpacity style={styles.navButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#1C1C1E" />
          </TouchableOpacity>
        </View>
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={48} color="#FF3B30" />
          <Text style={styles.errorText}>{error || 'Meal not found'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isLunch = meal.meal_type === 'lunch';
  const accentColor = isLunch ? '#FF6B35' : '#6B48FF';
  const mealTypeLabel = isLunch ? 'Lunch' : 'Dinner';
  const mealTypeIcon = isLunch ? 'sunny' : 'moon';

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Navigation Bar */}
      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#1C1C1E" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Meal Details</Text>
        <TouchableOpacity style={styles.navButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Photo or Color Banner */}
        {meal.photo_url ? (
          <Image source={{ uri: meal.photo_url }} style={styles.heroPhoto} />
        ) : (
          <View style={[styles.heroBanner, { backgroundColor: accentColor + '15' }]}>
            <Ionicons name={mealTypeIcon as any} size={64} color={accentColor} />
          </View>
        )}

        {/* Main Info Card */}
        <View style={styles.mainCard}>
          <View style={styles.mealHeader}>
            <View style={[styles.typeBadge, { backgroundColor: accentColor + '20' }]}>
              <Ionicons name={mealTypeIcon as any} size={14} color={accentColor} />
              <Text style={[styles.typeLabel, { color: accentColor }]}>
                {mealTypeLabel}
              </Text>
            </View>
          </View>

          <Text style={styles.mealName}>{meal.name}</Text>

          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={14} color="#8E8E93" />
            <Text style={styles.dateText}>{formatDateTime(meal.eaten_at)}</Text>
          </View>
        </View>

        {/* Notes Section */}
        {meal.notes ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="document-text-outline" size={18} color="#6C6C70" />
              <Text style={styles.cardTitle}>Notes</Text>
            </View>
            <Text style={styles.notesText}>{meal.notes}</Text>
          </View>
        ) : null}

        {/* Ingredients Section */}
        {meal.ingredients && meal.ingredients.length > 0 ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="leaf-outline" size={18} color="#6C6C70" />
              <Text style={styles.cardTitle}>Ingredients</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{meal.ingredients.length}</Text>
              </View>
            </View>
            <View style={styles.ingredientsList}>
              {meal.ingredients.map((ingredient, index) => (
                <View key={index} style={styles.ingredientRow}>
                  <View style={[styles.ingredientDot, { backgroundColor: accentColor }]} />
                  <Text style={styles.ingredientText}>{ingredient}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: accentColor }]}
            onPress={handleLogAgain}
            activeOpacity={0.8}
          >
            <Ionicons name="repeat-outline" size={18} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Log This Again</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F2F2F7',
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  heroPhoto: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    backgroundColor: '#F2F2F7',
  },
  heroBanner: {
    width: '100%',
    height: 160,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    gap: 8,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  mealName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 13,
    color: '#8E8E93',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1C1C1E',
    flex: 1,
  },
  countBadge: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6C6C70',
  },
  notesText: {
    fontSize: 15,
    color: '#3C3C43',
    lineHeight: 22,
  },
  ingredientsList: {
    gap: 8,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ingredientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  ingredientText: {
    fontSize: 15,
    color: '#3C3C43',
  },
  actionsSection: {
    marginTop: 4,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 15,
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 12,
  },
  bottomPadding: {
    height: 20,
  },
});
