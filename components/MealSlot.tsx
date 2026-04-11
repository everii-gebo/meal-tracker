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

interface MealSlotProps {
  mealType: 'lunch' | 'dinner';
  meal: Meal | null;
  onDelete?: (mealId: string) => void;
}

export function MealSlot({ mealType, meal, onDelete }: MealSlotProps) {
  const router = useRouter();

  const isLunch = mealType === 'lunch';
  const accentColor = isLunch ? '#FF6B35' : '#6B48FF';
  const icon = isLunch ? 'sunny' : 'moon';
  const label = isLunch ? 'Lunch' : 'Dinner';
  const timeHint = isLunch ? 'Usually around noon' : 'Usually around 6:30 PM';

  const handleLog = () => {
    router.push({
      pathname: '/meal/log',
      params: { mealType },
    });
  };

  if (!meal) {
    return (
      <TouchableOpacity
        style={[styles.emptySlot, { borderColor: accentColor + '40' }]}
        onPress={handleLog}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: accentColor + '15' }]}>
          <Ionicons name={icon as any} size={28} color={accentColor} />
        </View>
        <View style={styles.emptyTextContainer}>
          <Text style={styles.slotLabel}>{label}</Text>
          <Text style={styles.timeHint}>{timeHint}</Text>
        </View>
        <View style={[styles.addButton, { backgroundColor: accentColor }]}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.filledSlot}
      onPress={() => router.push(`/meal/${meal.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.filledContent}>
        <View style={[styles.colorBar, { backgroundColor: accentColor }]} />

        {meal.photo_url ? (
          <Image source={{ uri: meal.photo_url }} style={styles.mealPhoto} />
        ) : (
          <View style={[styles.mealPhotoPlaceholder, { backgroundColor: accentColor + '15' }]}>
            <Ionicons name={icon as any} size={22} color={accentColor} />
          </View>
        )}

        <View style={styles.mealInfo}>
          <View style={styles.mealHeader}>
            <Text style={[styles.slotLabelFilled, { color: accentColor }]}>{label}</Text>
            <Ionicons name="checkmark-circle" size={16} color="#34C759" />
          </View>
          <Text style={styles.mealName} numberOfLines={1}>{meal.name}</Text>
          {meal.notes ? (
            <Text style={styles.mealNotes} numberOfLines={1}>{meal.notes}</Text>
          ) : null}
          {meal.ingredients && meal.ingredients.length > 0 ? (
            <Text style={styles.ingredientsPreview} numberOfLines={1}>
              {meal.ingredients.slice(0, 3).join(' · ')}
            </Text>
          ) : null}
        </View>

        {onDelete && (
          <TouchableOpacity
            onPress={() => onDelete(meal.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="ellipsis-horizontal" size={20} color="#8E8E93" />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  emptySlot: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginVertical: 6,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTextContainer: {
    flex: 1,
  },
  slotLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  timeHint: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filledSlot: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  filledContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  colorBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  mealPhoto: {
    width: 56,
    height: 56,
    borderRadius: 12,
    marginLeft: 8,
  },
  mealPhotoPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 12,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealInfo: {
    flex: 1,
    gap: 2,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  slotLabelFilled: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  mealNotes: {
    fontSize: 13,
    color: '#6C6C70',
  },
  ingredientsPreview: {
    fontSize: 12,
    color: '#8E8E93',
  },
});
