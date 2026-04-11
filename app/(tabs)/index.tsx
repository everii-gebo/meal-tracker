import { MealSlot } from '@/components/MealSlot';
import { useAuth, signOut } from '@/hooks/useAuth';
import { useTodayMeals, deleteMeal } from '@/hooks/useMeals';
import { Meal } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { user } = useAuth();
  const { meals, loading, refetch } = useTodayMeals(user?.id);
  const router = useRouter();

  const lunchMeal = meals.find((m) => m.meal_type === 'lunch') ?? null;
  const dinnerMeal = meals.find((m) => m.meal_type === 'dinner') ?? null;

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleDeleteMeal = useCallback(
    (mealId: string) => {
      Alert.alert(
        'Delete Meal',
        'Are you sure you want to delete this meal?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              const { error } = await deleteMeal(mealId);
              if (error) {
                Alert.alert('Error', error);
              } else {
                refetch();
              }
            },
          },
        ]
      );
    },
    [refetch]
  );

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  const getBothLogged = () => lunchMeal && dinnerMeal;
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refetch}
            tintColor="#FF6B35"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.date}>{todayFormatted}</Text>
          </View>
          <TouchableOpacity style={styles.avatarButton} onPress={handleSignOut}>
            <Ionicons name="person-circle" size={38} color="#FF6B35" />
          </TouchableOpacity>
        </View>

        {/* Progress Banner */}
        {getBothLogged() ? (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={22} color="#34C759" />
            <Text style={styles.successText}>All meals logged for today!</Text>
          </View>
        ) : (
          <View style={styles.progressBanner}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>Today's Progress</Text>
              <Text style={styles.progressCount}>
                {[lunchMeal, dinnerMeal].filter(Boolean).length} / 2 meals logged
              </Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${([lunchMeal, dinnerMeal].filter(Boolean).length / 2) * 100}%`,
                  },
                ]}
              />
            </View>
          </View>
        )}

        {/* Meal Slots */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Meals</Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="#FF6B35" />
            </View>
          ) : (
            <>
              <MealSlot
                mealType="lunch"
                meal={lunchMeal}
                onDelete={handleDeleteMeal}
              />
              <MealSlot
                mealType="dinner"
                meal={dinnerMeal}
                onDelete={handleDeleteMeal}
              />
            </>
          )}
        </View>

        {/* Quick Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(tabs)/suggestions')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#FFE0D6' }]}>
                <Ionicons name="star" size={20} color="#FF6B35" />
              </View>
              <Text style={styles.quickActionLabel}>Suggestions</Text>
              <Text style={styles.quickActionSub}>Meals to revisit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(tabs)/kitchen')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#E0DAFF' }]}>
                <Ionicons name="restaurant" size={20} color="#6B48FF" />
              </View>
              <Text style={styles.quickActionLabel}>AI Kitchen</Text>
              <Text style={styles.quickActionSub}>Generate recipes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(tabs)/history')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#D6F5EB' }]}>
                <Ionicons name="time" size={20} color="#00C896" />
              </View>
              <Text style={styles.quickActionLabel}>History</Text>
              <Text style={styles.quickActionSub}>Past 30 days</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  date: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1C1E',
    marginTop: 2,
    letterSpacing: -0.5,
  },
  avatarButton: {
    padding: 2,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D6F5EB',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  successText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00864A',
  },
  progressBanner: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 14,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    gap: 10,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  progressCount: {
    fontSize: 13,
    color: '#8E8E93',
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FF6B35',
    borderRadius: 3,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  quickActionSub: {
    fontSize: 10,
    color: '#8E8E93',
    textAlign: 'center',
  },
  bottomSpacer: {
    height: 20,
  },
});
