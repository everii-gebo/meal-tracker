import { RecipeCard } from '@/components/RecipeCard';
import { generateRecipeIdeas, RecipeIdea } from '@/lib/openai';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const INGREDIENT_SUGGESTIONS = [
  'chicken, rice, broccoli',
  'pasta, tomatoes, garlic',
  'eggs, spinach, cheese',
  'salmon, lemon, asparagus',
  'beef, potatoes, carrots',
];

export default function KitchenScreen() {
  const [ingredients, setIngredients] = useState('');
  const [recipes, setRecipes] = useState<RecipeIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const router = useRouter();

  const handleGenerateRecipes = async () => {
    const trimmed = ingredients.trim();
    if (!trimmed) {
      Alert.alert('No Ingredients', 'Please enter at least one ingredient.');
      return;
    }

    const ingredientList = trimmed
      .split(',')
      .map((i) => i.trim())
      .filter((i) => i.length > 0);

    if (ingredientList.length === 0) {
      Alert.alert('No Ingredients', 'Please enter valid ingredients separated by commas.');
      return;
    }

    setLoading(true);
    setHasSearched(true);

    try {
      const ideas = await generateRecipeIdeas(ingredientList);
      setRecipes(ideas);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to generate recipes';
      Alert.alert('Error', message);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUseRecipe = (recipe: RecipeIdea) => {
    router.push({
      pathname: '/meal/log',
      params: {
        prefillName: recipe.name,
        prefillNotes: recipe.description,
        prefillIngredients: ingredients,
      },
    });
  };

  const handleSuggestionTap = (suggestion: string) => {
    setIngredients(suggestion);
  };

  const handleClear = () => {
    setIngredients('');
    setRecipes([]);
    setHasSearched(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <FlatList
          data={recipes}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item, index }) => (
            <RecipeCard recipe={item} index={index} onUseRecipe={handleUseRecipe} />
          )}
          ListHeaderComponent={
            <View>
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerIconRow}>
                  <View style={styles.headerIcon}>
                    <Ionicons name="restaurant" size={24} color="#6B48FF" />
                  </View>
                  <View>
                    <Text style={styles.title}>AI Kitchen</Text>
                    <Text style={styles.subtitle}>Enter ingredients to get recipe ideas</Text>
                  </View>
                </View>
              </View>

              {/* Input Section */}
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>What's in your kitchen?</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. chicken, garlic, lemon, herbs"
                    placeholderTextColor="#C7C7CC"
                    value={ingredients}
                    onChangeText={setIngredients}
                    multiline
                    maxLength={200}
                    returnKeyType="done"
                  />
                  {ingredients.length > 0 && (
                    <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
                      <Ionicons name="close-circle" size={18} color="#8E8E93" />
                    </TouchableOpacity>
                  )}
                </View>

                <Text style={styles.hint}>Separate ingredients with commas</Text>

                {/* Quick suggestions */}
                {!hasSearched && (
                  <View style={styles.suggestionsSection}>
                    <Text style={styles.suggestionsLabel}>Try an example:</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.suggestionsScroll}
                    >
                      {INGREDIENT_SUGGESTIONS.map((suggestion, i) => (
                        <TouchableOpacity
                          key={i}
                          style={styles.suggestionChip}
                          onPress={() => handleSuggestionTap(suggestion)}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.suggestionChipText}>{suggestion}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}

                <TouchableOpacity
                  style={[
                    styles.generateButton,
                    (loading || !ingredients.trim()) && styles.generateButtonDisabled,
                  ]}
                  onPress={handleGenerateRecipes}
                  disabled={loading || !ingredients.trim()}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator color="#FFFFFF" size="small" />
                      <Text style={styles.generateButtonText}>Generating ideas...</Text>
                    </View>
                  ) : (
                    <View style={styles.buttonRow}>
                      <Ionicons name="sparkles" size={18} color="#FFFFFF" />
                      <Text style={styles.generateButtonText}>Generate Recipe Ideas</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              {/* Results header */}
              {recipes.length > 0 && (
                <View style={styles.resultsHeader}>
                  <Text style={styles.resultsTitle}>
                    {recipes.length} Recipe {recipes.length === 1 ? 'Idea' : 'Ideas'}
                  </Text>
                  <Text style={styles.resultsSubtitle}>
                    Based on: {ingredients}
                  </Text>
                </View>
              )}

              {/* Loading skeleton state */}
              {loading && (
                <View style={styles.loadingContainer}>
                  <View style={styles.loadingCard}>
                    <ActivityIndicator color="#6B48FF" size="large" />
                    <Text style={styles.loadingTitle}>Thinking up recipes...</Text>
                    <Text style={styles.loadingSubtitle}>
                      Our AI is crafting personalized meal ideas based on your ingredients
                    </Text>
                  </View>
                </View>
              )}

              {/* Empty state after search */}
              {hasSearched && !loading && recipes.length === 0 && (
                <View style={styles.emptyContainer}>
                  <Ionicons name="sad-outline" size={48} color="#C7C7CC" />
                  <Text style={styles.emptyTitle}>No recipes found</Text>
                  <Text style={styles.emptySubtitle}>
                    Try adding more ingredients or check your OpenAI API key configuration.
                  </Text>
                </View>
              )}
            </View>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  flex: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E0DAFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  inputSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 10,
  },
  inputWrapper: {
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    padding: 12,
    minHeight: 80,
    position: 'relative',
  },
  textInput: {
    fontSize: 15,
    color: '#1C1C1E',
    lineHeight: 22,
    paddingRight: 28,
  },
  clearButton: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  hint: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 6,
    marginBottom: 12,
  },
  suggestionsSection: {
    marginBottom: 14,
    gap: 8,
  },
  suggestionsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  suggestionsScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  suggestionChip: {
    backgroundColor: '#F2F2F7',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  suggestionChipText: {
    fontSize: 13,
    color: '#6C6C70',
  },
  generateButton: {
    backgroundColor: '#6B48FF',
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6B48FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  generateButtonDisabled: {
    opacity: 0.5,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  resultsHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  resultsSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  loadingContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  loadingTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  loadingSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    marginTop: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    marginTop: 12,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
});
