import { api } from "../../convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;
const SPOONACULAR_BASE_URL = "https://api.spoonacular.com";

// Types for Spoonacular API responses
export interface SpoonacularIngredient {
  id: number;
  name: string;
  originalName: string;
  image: string;
  category: string;
  possibleUnits: string[];
  nutrition?: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
  };
}

export interface SpoonacularRecipe {
  id: number;
  title: string;
  image: string;
  servings: number;
  readyInMinutes: number;
  summary: string;
  instructions: { step: string }[];
  extendedIngredients: {
    id: number;
    name: string;
    amount: number;
    unit: string;
    original: string;
  }[];
  nutrition?: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
    fiber: number;
    sugar: number;
  };
  cuisines: string[];
  dishTypes: string[];
  diets: string[];
  healthScore?: number;
}

// Create hash for API request tracking
function createQueryHash(endpoint: string, params: Record<string, string | number | boolean>): string {
  const sortedParams = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join("&");
  return btoa(`${endpoint}?${sortedParams}`);
}

// Search ingredients with cache-first approach
export async function searchIngredients(query: string, userId?: string) {
  try {
    // First, search in local Convex cache
    const localResult = await convex.query(api.ingredients.searchIngredient, {
      query,
      userId,
    });

    if (!localResult.needsApiCall) {
      console.log(`Using cached ingredients for "${query}"`);
      return {
        ingredients: localResult.ingredients,
        source: "cache" as const,
      };
    }

    // If no cache hit, call Spoonacular API
    console.log(`Calling Spoonacular API for ingredients: "${query}"`);
    
    if (!SPOONACULAR_API_KEY) {
      throw new Error("Spoonacular API key not configured");
    }

    const params = {
      query,
      number: 10,
      addChildren: true,
      fillIngredients: true,
    };

    const queryHash = createQueryHash("ingredients/search", params);
    
    // Log API usage
    await convex.mutation(api.ingredients.logApiUsage, {
      apiName: "spoonacular",
      endpoint: "ingredients/search",
      queryHash,
    });

    const url = new URL(`${SPOONACULAR_BASE_URL}/food/ingredients/search`);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value.toString());
    });
    url.searchParams.append("apiKey", SPOONACULAR_API_KEY);

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      throw new Error(`Spoonacular API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Cache results in Convex for future use
    const cachedIngredients = await Promise.all(
      data.results.map(async (ingredient: SpoonacularIngredient) => {
        const ingredientId = await convex.mutation(api.ingredients.cacheIngredientFromApi, {
          spoonacularId: ingredient.id,
          name: ingredient.name,
          originalName: ingredient.originalName || ingredient.name,
          image: `https://spoonacular.com/cdn/ingredients_100x100/${ingredient.image}`,
          category: (ingredient as any).aisle || "other",
          possibleUnits: ingredient.possibleUnits || ["piece"],
          nutrition: ingredient.nutrition ? {
            calories: ingredient.nutrition.calories || 0,
            protein: ingredient.nutrition.protein || 0,
            fat: ingredient.nutrition.fat || 0,
            carbs: ingredient.nutrition.carbs || 0,
          } : undefined,
        });
        
        return { _id: ingredientId, ...ingredient };
      })
    );

    return {
      ingredients: cachedIngredients,
      source: "api" as const,
    };

  } catch (error) {
    console.error("Error searching ingredients:", error);
    throw error;
  }
}

// Find recipes by ingredients with cache-first approach
export async function findRecipesByIngredients(ingredients: string[], userId?: string) {
  try {
    // First, search in local Convex cache
    const localResult = await convex.query(api.recipes.searchRecipesByIngredients, {
      ingredientNames: ingredients,
      userId,
    });

    if (!localResult.needsApiCall) {
      console.log(`Using cached recipes for ingredients: ${ingredients.join(", ")}`);
      return {
        recipes: localResult.recipes,
        source: "cache" as const,
      };
    }

    // If no cache hit, call Spoonacular API
    console.log(`Calling Spoonacular API for recipes with ingredients: ${ingredients.join(", ")}`);
    
    if (!SPOONACULAR_API_KEY) {
      throw new Error("Spoonacular API key not configured");
    }

    const params = {
      ingredients: ingredients.join(","),
      number: 6,
      ranking: 1, // Maximize used ingredients
      ignorePantry: true,
    };

    const queryHash = createQueryHash("recipes/findByIngredients", params);
    
    // Log API usage
    await convex.mutation(api.ingredients.logApiUsage, {
      apiName: "spoonacular",
      endpoint: "recipes/findByIngredients",
      queryHash,
    });

    const url = new URL(`${SPOONACULAR_BASE_URL}/recipes/findByIngredients`);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value.toString());
    });
    url.searchParams.append("apiKey", SPOONACULAR_API_KEY);

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      throw new Error(`Spoonacular API error: ${response.status}`);
    }

    const recipes = await response.json();
    
    // Get detailed information for each recipe
    const detailedRecipes = await Promise.all(
      recipes.slice(0, 3).map(async (recipe: any) => {
        // Get recipe details
        const detailsUrl = new URL(`${SPOONACULAR_BASE_URL}/recipes/${recipe.id}/information`);
        detailsUrl.searchParams.append("includeNutrition", "true");
        detailsUrl.searchParams.append("apiKey", SPOONACULAR_API_KEY);

        const detailsResponse = await fetch(detailsUrl.toString());
        const details = await detailsResponse.json();

        // Cache recipe in Convex
        const recipeId = await convex.mutation(api.recipes.cacheRecipeFromSpoonacular, {
          spoonacularId: details.id,
          title: details.title,
          image: details.image || "/placeholder-recipe.jpg",
          servings: details.servings || 1,
          readyInMinutes: details.readyInMinutes || 30,
          summary: details.summary || "",
          instructions: details.analyzedInstructions?.[0]?.steps?.map((step: any) => step.step) || [],
          extendedIngredients: details.extendedIngredients?.map((ing: any) => ({
            id: ing.id,
            name: ing.name,
            amount: ing.amount,
            unit: ing.unit,
            original: ing.original,
          })) || [],
          nutrition: details.nutrition ? {
            calories: details.nutrition.calories || 0,
            protein: details.nutrition.protein || 0,
            fat: details.nutrition.fat || 0,
            carbs: details.nutrition.carbs || 0,
            fiber: details.nutrition.fiber || 0,
            sugar: details.nutrition.sugar || 0,
          } : undefined,
          cuisines: details.cuisines || [],
          dishTypes: details.dishTypes || [],
          diets: details.diets || [],
          healthScore: details.healthScore,
        });

        return { _id: recipeId, ...details };
      })
    );

    return {
      recipes: detailedRecipes,
      source: "api" as const,
    };

  } catch (error) {
    console.error("Error finding recipes:", error);
    throw error;
  }
}

// Get ingredient details by ID
export async function getIngredientDetails(ingredientId: number) {
  try {
    // Check cache first
    const cached = await convex.query(api.ingredients.getIngredientBySpoonacularId, {
      spoonacularId: ingredientId,
    });

    if (cached) {
      console.log(`Using cached ingredient details for ID: ${ingredientId}`);
      return cached;
    }

    // If not cached, call API
    if (!SPOONACULAR_API_KEY) {
      throw new Error("Spoonacular API key not configured");
    }

    const url = new URL(`${SPOONACULAR_BASE_URL}/food/ingredients/${ingredientId}/information`);
    url.searchParams.append("amount", "1");
    url.searchParams.append("unit", "piece");
    url.searchParams.append("apiKey", SPOONACULAR_API_KEY);

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      throw new Error(`Spoonacular API error: ${response.status}`);
    }

    const ingredient = await response.json();

    // Cache the ingredient
    const cachedId = await convex.mutation(api.ingredients.cacheIngredientFromApi, {
      spoonacularId: ingredient.id,
      name: ingredient.name,
      originalName: ingredient.originalName || ingredient.name,
      image: `https://spoonacular.com/cdn/ingredients_100x100/${ingredient.image}`,
      category: ingredient.aisle || "other",
      possibleUnits: ingredient.possibleUnits || ["piece"],
      nutrition: ingredient.nutrition ? {
        calories: ingredient.nutrition.calories || 0,
        protein: ingredient.nutrition.protein || 0,
        fat: ingredient.nutrition.fat || 0,
        carbs: ingredient.nutrition.carbs || 0,
      } : undefined,
    });

    return { _id: cachedId, ...ingredient };

  } catch (error) {
    console.error("Error getting ingredient details:", error);
    throw error;
  }
} 