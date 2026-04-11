import { useAuth } from '@/hooks/useAuth';
import { logMeal } from '@/hooks/useMeals';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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

export default function LogMealScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{
    mealType?: string;
    prefillName?: string;
    prefillType?: string;
    prefillIngredients?: string;
    prefillNotes?: string;
  }>();

  const initialType = (params.mealType || params.prefillType || 'lunch') as 'lunch' | 'dinner';

  const [mealType, setMealType] = useState<'lunch' | 'dinner'>(initialType);
  const [name, setName] = useState(params.prefillName || '');
  const [notes, setNotes] = useState(params.prefillNotes || '');
  const [ingredientsText, setIngredientsText] = useState(params.prefillIngredients || '');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePickPhoto = async () => {
    Alert.alert('Add Photo', 'Choose a source', [
      {
        text: 'Camera',
        onPress: async () => {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
            return;
          }
          const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
          });
          if (!result.canceled && result.assets[0]) {
            setPhotoUri(result.assets[0].uri);
          }
        },
      },
      {
        text: 'Photo Library',
        onPress: async () => {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Photo library permission is required to select photos.');
            return;
          }
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
          });
          if (!result.canceled && result.assets[0]) {
            setPhotoUri(result.assets[0].uri);
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Please enter a meal name.');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'You must be logged in to log a meal.');
      return;
    }

    setLoading(true);

    const ingredients = ingredientsText
      .split(',')
      .map((i) => i.trim())
      .filter((i) => i.length > 0);

    // Note: In a production app, you would upload photoUri to Supabase Storage
    // and use the resulting public URL here. For this implementation, we skip photo upload
    // as it requires Supabase Storage bucket setup.

    const { error } = await logMeal({
      user_id: user.id,
      meal_type: mealType,
      name: name.trim(),
      notes: notes.trim() || null,
      ingredients: ingredients.length > 0 ? ingredients : null,
      photo_url: null, // photoUri would be uploaded to Supabase Storage
      eaten_at: new Date().toISOString(),
    });

    setLoading(false);

    if (error) {
      Alert.alert('Error', error);
      return;
    }

    router.back();
  };

  const lunchColor = '#FF6B35';
  const dinnerColor = '#6B48FF';
  const activeColor = mealType === 'lunch' ? lunchColor : dinnerColor;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={22} color="#1C1C1E" />
          </TouchableOpacity>
          <Text style={styles.navTitle}>Log Meal</Text>
          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: activeColor }, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.saveButtonText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Meal Type Toggle */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Meal Type</Text>
            <View style={styles.typeToggle}>
              <TouchableOpacity
                style={[
                  styles.typeOption,
                  mealType === 'lunch' && [styles.typeOptionActive, { backgroundColor: lunchColor }],
                ]}
                onPress={() => setMealType('lunch')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="sunny"
                  size={18}
                  color={mealType === 'lunch' ? '#FFFFFF' : '#8E8E93'}
                />
                <Text
                  style={[
                    styles.typeOptionText,
                    mealType === 'lunch' && styles.typeOptionTextActive,
                  ]}
                >
                  Lunch
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeOption,
                  mealType === 'dinner' && [styles.typeOptionActive, { backgroundColor: dinnerColor }],
                ]}
                onPress={() => setMealType('dinner')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="moon"
                  size={18}
                  color={mealType === 'dinner' ? '#FFFFFF' : '#8E8E93'}
                />
                <Text
                  style={[
                    styles.typeOptionText,
                    mealType === 'dinner' && styles.typeOptionTextActive,
                  ]}
                >
                  Dinner
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Photo */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Photo (Optional)</Text>
            {photoUri ? (
              <View style={styles.photoContainer}>
                <Image source={{ uri: photoUri }} style={styles.photo} />
                <TouchableOpacity
                  style={styles.removePhotoButton}
                  onPress={() => setPhotoUri(null)}
                >
                  <Ionicons name="close-circle" size={28} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.photoPlaceholder}
                onPress={handlePickPhoto}
                activeOpacity={0.7}
              >
                <Ionicons name="camera-outline" size={28} color="#8E8E93" />
                <Text style={styles.photoPlaceholderText}>Add a photo</Text>
                <Text style={styles.photoPlaceholderSub}>Camera or library</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Meal Name */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Meal Name *</Text>
            <View style={styles.inputCard}>
              <TextInput
                style={styles.input}
                placeholder="e.g. Grilled Chicken Salad"
                placeholderTextColor="#C7C7CC"
                value={name}
                onChangeText={setName}
                maxLength={100}
                returnKeyType="next"
              />
            </View>
          </View>

          {/* Ingredients */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Ingredients (Optional)</Text>
            <Text style={styles.sectionHint}>Separate with commas</Text>
            <View style={styles.inputCard}>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="e.g. chicken breast, lettuce, tomatoes, olive oil"
                placeholderTextColor="#C7C7CC"
                value={ingredientsText}
                onChangeText={setIngredientsText}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Ingredient Preview Pills */}
            {ingredientsText.trim().length > 0 && (
              <View style={styles.pillsContainer}>
                {ingredientsText
                  .split(',')
                  .map((i) => i.trim())
                  .filter((i) => i.length > 0)
                  .map((ingredient, index) => (
                    <View
                      key={index}
                      style={[styles.pill, { backgroundColor: activeColor + '15' }]}
                    >
                      <Text style={[styles.pillText, { color: activeColor }]}>
                        {ingredient}
                      </Text>
                    </View>
                  ))}
              </View>
            )}
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Notes (Optional)</Text>
            <View style={styles.inputCard}>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="How was it? Any modifications? Rating?"
                placeholderTextColor="#C7C7CC"
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                maxLength={500}
              />
            </View>
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>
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
  saveButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    minWidth: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1C1E',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  sectionHint: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: -4,
    marginBottom: 8,
  },
  typeToggle: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 11,
    gap: 6,
  },
  typeOptionActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  typeOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8E8E93',
  },
  typeOptionTextActive: {
    color: '#FFFFFF',
  },
  photoContainer: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  photo: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    backgroundColor: '#F2F2F7',
  },
  removePhotoButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
  },
  photoPlaceholder: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoPlaceholderText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8E8E93',
  },
  photoPlaceholderSub: {
    fontSize: 12,
    color: '#C7C7CC',
  },
  inputCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1C1C1E',
  },
  multilineInput: {
    minHeight: 90,
    paddingTop: 14,
  },
  pillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
});
