import { api } from "../../convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

// Search ingredients using server action (solves API key issue)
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

    // If no cache hit, call Spoonacular API via server action
    console.log(`Calling Spoonacular API for ingredients: "${query}"`);
    
    const results = await convex.action(api.actions.searchSpoonacularIngredients, {
      query,
      userId,
    });

    // Cache results in Convex for future use
    const cachedIngredients = await Promise.all(
      results.map(async (ingredient: any) => {
        const ingredientId = await convex.mutation(api.ingredients.cacheIngredientFromApi, {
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

// Find recipes by ingredients using server action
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

    // If no cache hit, call Spoonacular API via server action
    console.log(`Calling Spoonacular API for recipes with ingredients: ${ingredients.join(", ")}`);
    
    const results = await convex.action(api.actions.searchSpoonacularRecipes, {
      ingredients,
      userId,
    });

    // Cache results in Convex for future use
    const cachedRecipes = await Promise.all(
      results.map(async (recipe: any) => {
        const recipeId = await convex.mutation(api.recipes.cacheRecipeFromSpoonacular, {
          spoonacularId: recipe.id,
          title: recipe.title,
          image: recipe.image,
          servings: recipe.servings || 3,
          readyInMinutes: recipe.readyInMinutes || 30,
          summary: recipe.summary || "Delicious recipe",
          instructions: (recipe.instructions?.map((inst: any) => inst.step) || []).filter((instruction: string) => instruction && instruction !== 'undefined'),
          extendedIngredients: recipe.extendedIngredients?.map((ing: any) => ({
            id: ing.id,
            name: ing.name,
            amount: ing.amount,
            unit: ing.unit,
            original: ing.original,
          })) || [],
          nutrition: recipe.nutrition,
          cuisines: recipe.cuisines || [],
          dishTypes: recipe.dishTypes || [],
          diets: recipe.diets || [],
          healthScore: recipe.healthScore,
        });
        
        return { _id: recipeId, ...recipe };
      })
    );

    return {
      recipes: cachedRecipes,
      source: "api" as const,
    };

  } catch (error) {
    console.error("Error finding recipes:", error);
    throw error;
  }
} 