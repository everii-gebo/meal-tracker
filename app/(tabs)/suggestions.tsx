import { useAuth } from '@/hooks/useAuth';
import { useSuggestions } from '@/hooks/useMeals';
import { Meal } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type SuggestionMeal = Meal & { daysSince: number };

function SuggestionItem({
  item,
  onPress,
}: {
  item: SuggestionMeal;
  onPress: (meal: SuggestionMeal) => void;
}) {
  const isLunch = item.meal_type === 'lunch';
  const accentColor = isLunch ? '#FF6B35' : '#6B48FF';
  const icon = isLunch ? 'sunny-outline' : 'moon-outline';

  const getDayLabel = (days: number) => {
    if (days === 14) return '2 weeks ago';
    if (days < 21) return `${days} days ago`;
    if (days < 28) return `${Math.floor(days / 7)} weeks ago`;
    if (days < 60) return `${Math.floor(days / 7)} weeks ago`;
    return `${Math.floor(days / 30)} months ago`;
  };

  const getUrgencyColor = (days: number) => {
    if (days > 60) return '#FF3B30';
    if (days > 30) return '#FF9500';
    return '#34C759';
  };

  return (
    <TouchableOpacity
      style={styles.suggestionCard}
      onPress={() => onPress(item)}
      activeOpacity={0.7}
    >
      <View style={[styles.typeIcon, { backgroundColor: accentColor + '15' }]}>
        <Ionicons name={icon as any} size={22} color={accentColor} />
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.mealName} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.typeBadge, { backgroundColor: accentColor + '20' }]}>
            <Text style={[styles.typeLabel, { color: accentColor }]}>
              {isLunch ? 'Lunch' : 'Dinner'}
            </Text>
          </View>
          {item.ingredients && item.ingredients.length > 0 && (
            <Text style={styles.ingredientsPreview} numberOfLines={1}>
              {item.ingredients.slice(0, 2).join(', ')}
              {item.ingredients.length > 2 ? ` +${item.ingredients.length - 2}` : ''}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.rightSection}>
        <View style={[styles.daysChip, { backgroundColor: getUrgencyColor(item.daysSince) + '15' }]}>
          <Ionicons name="time-outline" size={12} color={getUrgencyColor(item.daysSince)} />
          <Text style={[styles.daysText, { color: getUrgencyColor(item.daysSince) }]}>
            {getDayLabel(item.daysSince)}
          </Text>
        </View>
        <Ionicons name="add-circle-outline" size={22} color="#8E8E93" style={styles.addIcon} />
      </View>
    </TouchableOpacity>
  );
}

export default function SuggestionsScreen() {
  const { user } = useAuth();
  const { suggestions, loading, error, refetch } = useSuggestions(user?.id);
  const router = useRouter();

  const handleSuggestionPress = (meal: SuggestionMeal) => {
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
        <View style={styles.header}>
          <Text style={styles.title}>Suggestions</Text>
          <Text style={styles.subtitle}>Meals to revisit</Text>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator color="#FF6B35" size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Suggestions</Text>
        </View>
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={48} color="#FF3B30" />
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retryText} onPress={refetch}>
            Tap to retry
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={suggestions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SuggestionItem item={item} onPress={handleSuggestionPress} />
        )}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.title}>Suggestions</Text>
              <Text style={styles.subtitle}>
                Meals you haven't had in 2+ weeks
              </Text>
            </View>

            {suggestions.length > 0 && (
              <View style={styles.infoBanner}>
                <Ionicons name="bulb-outline" size={18} color="#FF9500" />
                <Text style={styles.infoBannerText}>
                  Tap any meal to pre-fill a new log entry
                </Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="star-outline" size={48} color="#C7C7CC" />
            </View>
            <Text style={styles.emptyTitle}>No suggestions yet</Text>
            <Text style={styles.emptySubtitle}>
              Log meals regularly to get smart suggestions on what to have next. Suggestions appear for meals not eaten in over 2 weeks.
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refetch}
            tintColor="#FF6B35"
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  infoBannerText: {
    fontSize: 13,
    color: '#E65100',
    fontWeight: '500',
    flex: 1,
  },
  listContent: {
    paddingBottom: 32,
  },
  suggestionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 5,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  typeIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
    gap: 5,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  ingredientsPreview: {
    fontSize: 12,
    color: '#8E8E93',
    flex: 1,
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: 6,
  },
  daysChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 3,
  },
  daysText: {
    fontSize: 11,
    fontWeight: '600',
  },
  addIcon: {
    marginTop: 2,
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
  retryText: {
    fontSize: 15,
    color: '#FF6B35',
    fontWeight: '600',
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    marginTop: 40,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
});
