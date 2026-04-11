const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export interface RecipeIdea {
  name: string;
  description: string;
  steps: string[];
}

export interface RecipeResponse {
  meals: RecipeIdea[];
}

export async function generateRecipeIdeas(ingredients: string[]): Promise<RecipeIdea[]> {
  if (!OPENAI_API_KEY) {
    throw new Error('OpenAI API key is not configured. Please add EXPO_PUBLIC_OPENAI_API_KEY to your .env.local file.');
  }

  const ingredientList = ingredients.join(', ');

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a helpful culinary assistant. When given a list of ingredients, you suggest 3 creative, practical meal ideas that can be made primarily with those ingredients.

Always respond with valid JSON in this exact format:
{
  "meals": [
    {
      "name": "Meal Name",
      "description": "A brief, appetizing 1-2 sentence description of the dish",
      "steps": [
        "Step 1: Detailed instruction",
        "Step 2: Detailed instruction",
        "Step 3: Detailed instruction"
      ]
    }
  ]
}

Keep steps concise but actionable. Aim for 4-8 steps per recipe. Focus on meals that are realistic to prepare at home.`,
        },
        {
          role: 'user',
          content: `I have these ingredients: ${ingredientList}. What meals can I make?`,
        },
      ],
      temperature: 0.7,
      max_tokens: 1500,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Unknown error' } }));
    throw new Error(
      `OpenAI API error: ${error?.error?.message || response.statusText}`
    );
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('No response from OpenAI API');
  }

  const parsed: RecipeResponse = JSON.parse(content);

  if (!parsed.meals || !Array.isArray(parsed.meals)) {
    throw new Error('Invalid response format from OpenAI API');
  }

  return parsed.meals;
}
