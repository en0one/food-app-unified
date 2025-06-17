"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import crypto from "crypto";

// Generate hash for ingredient combination (for Gemini caching)
export const generateIngredientsHash = action({
  args: { ingredients: v.array(v.string()) },
  handler: async (ctx, args) => {
    const sortedIngredients = args.ingredients.sort().join(",");
    return crypto.createHash("md5").update(sortedIngredients).digest("hex");
  },
});

// Create hash for API request tracking
export const createQueryHash = action({
  args: { 
    endpoint: v.string(), 
    params: v.string() // JSON stringified params
  },
  handler: async (ctx, args) => {
    return btoa(`${args.endpoint}?${args.params}`);
  },
});

// Spoonacular API actions (server-side with access to API keys)
export const searchSpoonacularIngredients = action({
  args: { 
    query: v.string(),
    userId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;
    
    if (!SPOONACULAR_API_KEY) {
      throw new Error("Spoonacular API key not configured in server environment");
    }

    const params = {
      query: args.query,
      number: 10,
      addChildren: true,
      fillIngredients: true,
    };

    const url = new URL("https://api.spoonacular.com/food/ingredients/search");
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value.toString());
    });
    url.searchParams.append("apiKey", SPOONACULAR_API_KEY);

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      throw new Error(`Spoonacular API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Enhanced results with better category mapping
    const enhancedResults = data.results.map((ingredient: any) => ({
      ...ingredient,
      aisle: ingredient.aisle || "Other", // Ensure aisle is always present
      category: mapIngredientCategory(ingredient.aisle, ingredient.name),
    }));
    
    return enhancedResults;
  },
});

// Helper function to map ingredient categories
function mapIngredientCategory(aisle: string, name: string): string {
  if (!aisle || aisle === "null" || aisle === "") {
    // Fallback based on ingredient name
    const lowerName = name.toLowerCase();
    
    if (lowerName.includes("chicken") || lowerName.includes("beef") || lowerName.includes("pork") || 
        lowerName.includes("meat") || lowerName.includes("sausage")) return "Meat";
    if (lowerName.includes("fish") || lowerName.includes("salmon") || lowerName.includes("tuna")) return "Seafood";
    if (lowerName.includes("milk") || lowerName.includes("cheese") || lowerName.includes("yogurt") || 
        lowerName.includes("cream") || lowerName.includes("butter")) return "Dairy";
    if (lowerName.includes("tomato") || lowerName.includes("onion") || lowerName.includes("pepper") || 
        lowerName.includes("carrot") || lowerName.includes("potato")) return "Vegetables";
    if (lowerName.includes("apple") || lowerName.includes("banana") || lowerName.includes("orange") || 
        lowerName.includes("berry")) return "Fruits";
    if (lowerName.includes("rice") || lowerName.includes("pasta") || lowerName.includes("bread") || 
        lowerName.includes("flour")) return "Grains";
    if (lowerName.includes("salt") || lowerName.includes("pepper") || lowerName.includes("garlic") || 
        lowerName.includes("basil") || lowerName.includes("oregano")) return "Spices";
    
    return "Other";
  }
  
  // Map Spoonacular aisles to cleaner categories
  const aisleMap: Record<string, string> = {
    "Meat": "Meat",
    "Seafood": "Seafood", 
    "Produce": "Vegetables",
    "Dairy and Eggs": "Dairy",
    "Pantry": "Pantry",
    "Bread/Bakery": "Bakery",
    "Frozen": "Frozen",
    "Canned and Jarred": "Canned",
    "Condiments": "Condiments",
    "Spices and Seasonings": "Spices",
    "Nuts": "Nuts",
    "Beverages": "Beverages",
    "Oil, Vinegar, Salad Dressing": "Oils & Vinegars",
    "Baking": "Baking",
    "Cereal": "Grains"
  };
  
  return aisleMap[aisle] || aisle || "Other";
}

// Gemini fallback for ingredients not found in Spoonacular
export const generateIngredientWithGemini = action({
  args: { 
    ingredientName: v.string(),
    userId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY;
    
    if (!GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured in server environment");
    }

    const prompt = `
Create ingredient data for: "${args.ingredientName}"

Please provide a JSON response with the following structure:
{
  "id": 999999,
  "name": "ingredient name in English",
  "originalName": "original input name",
  "image": "ingredient.jpg",
  "aisle": "category name",
  "category": "category name",
  "possibleUnits": ["piece", "cup", "tablespoon"],
  "nutrition": {
    "calories": 25,
    "protein": 1,
    "fat": 0,
    "carbs": 6,
    "fiber": 2,
    "sugar": 3
  }
}

Return only valid JSON, no additional text.
Make the ingredient name in proper English, assign an appropriate category (Vegetables, Fruits, Meat, Dairy, Grains, Spices, etc.), and provide realistic nutritional information per 100g.
`;

    const requestBody = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    };

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error("No ingredient data generated by Gemini");
    }

    // Clean up the response to ensure it's valid JSON
    const cleanText = generatedText.replace(/```json\n?/, '').replace(/```\n?$/, '').trim();
    
    try {
      const ingredientData = JSON.parse(cleanText);
      return ingredientData;
    } catch (error) {
      throw new Error("Failed to parse Gemini response as JSON");
    }
  },
});

export const searchSpoonacularRecipes = action({
  args: { 
    ingredients: v.array(v.string()),
    userId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;
    
    if (!SPOONACULAR_API_KEY) {
      throw new Error("Spoonacular API key not configured in server environment");
    }

    const params = {
      ingredients: args.ingredients.join(","),
      number: 6,
      ranking: 1,
      ignorePantry: true,
    };

    const url = new URL("https://api.spoonacular.com/recipes/findByIngredients");
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value.toString());
    });
    url.searchParams.append("apiKey", SPOONACULAR_API_KEY);

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      throw new Error(`Spoonacular API error: ${response.status}`);
    }

    const data = await response.json();
    return data;
  },
});

// Gemini API action for recipe generation
export const generateGeminiRecipe = action({
  args: { 
    ingredients: v.array(v.string()),
    userId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY;
    
    if (!GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured in server environment");
    }

    const prompt = `
Create a detailed recipe using these ingredients: ${args.ingredients.join(", ")}

Please provide a JSON response with the following structure:
{
  "recipes": [
    {
      "title": "Recipe Name",
              "servings": 3,
      "readyInMinutes": 30,
      "summary": "Brief description of the recipe",
      "instructions": [
        "Step 1: Detailed instruction",
        "Step 2: Detailed instruction"
      ],
      "ingredients": [
        {
          "name": "ingredient name",
          "amount": 2,
          "unit": "cups",
          "original": "2 cups of ingredient name"
        }
      ],
      "nutrition": {
        "calories": 350,
        "protein": 25,
        "fat": 12,
        "carbs": 35,
        "fiber": 5,
        "sugar": 8
      },
      "cuisines": ["Italian"],
      "dishTypes": ["main course"],
      "diets": ["vegetarian"],
      "healthScore": 85
    }
  ]
}

Return only valid JSON, no additional text.
Ingredients available: ${args.ingredients.join(", ")}
`;

    const requestBody = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    };

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error("No recipe generated by Gemini");
    }

    return generatedText;
  },
}); 