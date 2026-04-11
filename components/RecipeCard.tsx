import { RecipeIdea } from '@/lib/openai';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface RecipeCardProps {
  recipe: RecipeIdea;
  index: number;
  onUseRecipe?: (recipe: RecipeIdea) => void;
}

const CARD_COLORS = ['#FF6B35', '#6B48FF', '#00C896'];

export function RecipeCard({ recipe, index, onUseRecipe }: RecipeCardProps) {
  const [expanded, setExpanded] = useState(false);
  const accentColor = CARD_COLORS[index % CARD_COLORS.length];

  return (
    <View style={[styles.card, { borderTopColor: accentColor }]}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          <View style={[styles.numberBadge, { backgroundColor: accentColor }]}>
            <Text style={styles.numberText}>{index + 1}</Text>
          </View>
          <View style={styles.titleArea}>
            <Text style={styles.recipeName}>{recipe.name}</Text>
            <Text style={styles.recipeDescription} numberOfLines={expanded ? undefined : 2}>
              {recipe.description}
            </Text>
          </View>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color="#8E8E93"
        />
      </TouchableOpacity>

      {expanded && (
        <View style={styles.expandedContent}>
          <View style={styles.divider} />

          <View style={styles.stepsSection}>
            <Text style={styles.stepsTitle}>Instructions</Text>
            {recipe.steps.map((step, stepIndex) => (
              <View key={stepIndex} style={styles.stepRow}>
                <View style={[styles.stepNumber, { backgroundColor: accentColor + '20' }]}>
                  <Text style={[styles.stepNumberText, { color: accentColor }]}>
                    {stepIndex + 1}
                  </Text>
                </View>
                <Text style={styles.stepText}>{step.replace(/^Step \d+:\s*/i, '')}</Text>
              </View>
            ))}
          </View>

          {onUseRecipe && (
            <TouchableOpacity
              style={[styles.useButton, { backgroundColor: accentColor }]}
              onPress={() => onUseRecipe(recipe)}
              activeOpacity={0.8}
            >
              <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.useButtonText}>Log This Meal</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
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
    borderTopWidth: 3,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    gap: 12,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  numberBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  numberText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  titleArea: {
    flex: 1,
    gap: 4,
  },
  recipeName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  recipeDescription: {
    fontSize: 14,
    color: '#6C6C70',
    lineHeight: 20,
  },
  expandedContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#F2F2F7',
    marginBottom: 16,
  },
  stepsSection: {
    gap: 10,
  },
  stepsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#1C1C1E',
    lineHeight: 20,
  },
  useButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
  },
  useButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
