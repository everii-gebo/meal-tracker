import { Meal } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface MealCardProps {
  meal: Meal;
  onDelete?: (mealId: string) => void;
  showDate?: boolean;
}

export function MealCard({ meal, onDelete, showDate = false }: MealCardProps) {
  const router = useRouter();

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    }
  };

  const mealTypeColor = meal.meal_type === 'lunch' ? '#FF6B35' : '#6B48FF';
  const mealTypeLabel = meal.meal_type === 'lunch' ? 'Lunch' : 'Dinner';

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/meal/${meal.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        {meal.photo_url ? (
          <Image source={{ uri: meal.photo_url }} style={styles.photo} />
        ) : (
          <View style={[styles.photoPlaceholder, { backgroundColor: mealTypeColor + '20' }]}>
            <Ionicons
              name={meal.meal_type === 'lunch' ? 'sunny-outline' : 'moon-outline'}
              size={24}
              color={mealTypeColor}
            />
          </View>
        )}

        <View style={styles.details}>
          <View style={styles.headerRow}>
            <Text style={styles.mealName} numberOfLines={1}>
              {meal.name}
            </Text>
            <View style={[styles.typeBadge, { backgroundColor: mealTypeColor + '20' }]}>
              <Text style={[styles.typeLabel, { color: mealTypeColor }]}>
                {mealTypeLabel}
              </Text>
            </View>
          </View>

          {showDate && (
            <Text style={styles.dateText}>{formatDate(meal.eaten_at)}</Text>
          )}

          {meal.notes ? (
            <Text style={styles.notes} numberOfLines={2}>
              {meal.notes}
            </Text>
          ) : null}

          {meal.ingredients && meal.ingredients.length > 0 ? (
            <View style={styles.ingredientsRow}>
              <Ionicons name="leaf-outline" size={12} color="#8E8E93" />
              <Text style={styles.ingredientsText} numberOfLines={1}>
                {meal.ingredients.slice(0, 3).join(', ')}
                {meal.ingredients.length > 3 ? ` +${meal.ingredients.length - 3} more` : ''}
              </Text>
            </View>
          ) : null}
        </View>

        {onDelete && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => onDelete(meal.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="trash-outline" size={18} color="#FF3B30" />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  photo: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#F2F2F7',
  },
  photoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    flex: 1,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  notes: {
    fontSize: 13,
    color: '#6C6C70',
    lineHeight: 18,
  },
  ingredientsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ingredientsText: {
    fontSize: 12,
    color: '#8E8E93',
    flex: 1,
  },
  deleteButton: {
    padding: 4,
  },
});
