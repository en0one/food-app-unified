import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Search recipes locally based on ingredients
export const searchRecipesByIngredients = query({
  args: { 
    ingredientNames: v.array(v.string()),
    userId: v.optional(v.string()) 
  },
  handler: async (ctx, args) => {
    // Generate a simple hash for ingredients (we'll use actions for crypto later)
    const ingredientsHash = args.ingredientNames.sort().join(",");
    
    // First, check if we have cached recipes for this exact ingredient combination
    const cachedRecipe = await ctx.db
      .query("globalRecipes")
      .withIndex("by_gemini_hash", (q) => q.eq("geminiHash", ingredientsHash))
      .first();

    if (cachedRecipe) {
      console.log(`Found cached recipe for ingredients: ${args.ingredientNames.join(", ")}`);
      return {
        recipes: [cachedRecipe],
        source: "local" as const,
        needsApiCall: false
      };
    }

    // Search for recipes containing any of these ingredients
    const matchingRecipes = await ctx.db
      .query("globalRecipes")
      .collect();

    const recipesWithIngredients = matchingRecipes.filter(recipe => {
      const recipeIngredientNames = recipe.extendedIngredients.map(ing => 
        ing.name.toLowerCase()
      );
      
      // Check if recipe contains at least 70% of user's ingredients
      const matchCount = args.ingredientNames.filter(ingredient =>
        recipeIngredientNames.some(recipeIng => 
          recipeIng.includes(ingredient.toLowerCase()) ||
          ingredient.toLowerCase().includes(recipeIng)
        )
      ).length;

      return matchCount >= Math.ceil(args.ingredientNames.length * 0.7);
    });

    if (recipesWithIngredients.length > 0) {
      console.log(`Found ${recipesWithIngredients.length} matching recipes locally`);
      return {
        recipes: recipesWithIngredients,
        source: "local" as const,
        needsApiCall: false
      };
    }

    // If no local results, indicate API call is needed
    return {
      recipes: [],
      source: "api_needed" as const,
      needsApiCall: true,
      ingredientsHash
    };
  },
});

// Cache recipe from Spoonacular API response
export const cacheRecipeFromSpoonacular = mutation({
  args: {
    spoonacularId: v.number(),
    title: v.string(),
    image: v.string(),
    servings: v.number(),
    readyInMinutes: v.number(),
    summary: v.string(),
    instructions: v.array(v.string()),
    extendedIngredients: v.array(v.object({
      id: v.number(),
      name: v.string(),
      amount: v.number(),
      unit: v.string(),
      original: v.string(),
    })),
    nutrition: v.optional(v.object({
      calories: v.number(),
      protein: v.number(),
      fat: v.number(),
      carbs: v.number(),
      fiber: v.number(),
      sugar: v.number(),
    })),
    cuisines: v.array(v.string()),
    dishTypes: v.array(v.string()),
    diets: v.array(v.string()),
    healthScore: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Check if recipe already exists
    const existing = await ctx.db
      .query("globalRecipes")
      .withIndex("by_spoonacular_id", (q) => 
        q.eq("spoonacularId", args.spoonacularId)
      )
      .first();

    if (existing) {
      // Update existing recipe
      await ctx.db.patch(existing._id, {
        ...args,
        sourceApi: "spoonacular",
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    // Create new recipe cache entry
    const recipeId = await ctx.db.insert("globalRecipes", {
      ...args,
      sourceApi: "spoonacular",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    console.log(`Cached new recipe from Spoonacular: ${args.title}`);
    return recipeId;
  },
});

// Cache recipe from Gemini API response
export const cacheRecipeFromGemini = mutation({
  args: {
    geminiHash: v.string(),
    title: v.string(),
    image: v.string(),
    servings: v.number(),
    readyInMinutes: v.number(),
    summary: v.string(),
    instructions: v.array(v.string()),
    extendedIngredients: v.array(v.object({
      id: v.number(),
      name: v.string(),
      amount: v.number(),
      unit: v.string(),
      original: v.string(),
    })),
    nutrition: v.optional(v.object({
      calories: v.number(),
      protein: v.number(),
      fat: v.number(),
      carbs: v.number(),
      fiber: v.number(),
      sugar: v.number(),
    })),
    cuisines: v.array(v.string()),
    dishTypes: v.array(v.string()),
    diets: v.array(v.string()),
    healthScore: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Check if recipe with this hash already exists
    const existing = await ctx.db
      .query("globalRecipes")
      .withIndex("by_gemini_hash", (q) => 
        q.eq("geminiHash", args.geminiHash)
      )
      .first();

    if (existing) {
      // Update existing recipe
      await ctx.db.patch(existing._id, {
        ...args,
        sourceApi: "gemini",
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    // Create new recipe cache entry
    const recipeId = await ctx.db.insert("globalRecipes", {
      ...args,
      sourceApi: "gemini",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    console.log(`Cached new recipe from Gemini: ${args.title}`);
    return recipeId;
  },
});

// Add recipe to user's collection
export const addToUserRecipes = mutation({
  args: {
    userId: v.string(),
    recipeId: v.id("globalRecipes"),
    status: v.string(), // "to_cook", "cooked", "favorite"
    rating: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if recipe already exists in user's collection
    const existing = await ctx.db
      .query("userRecipes")
      .withIndex("by_user_recipe", (q) => 
        q.eq("userId", args.userId).eq("recipeId", args.recipeId)
      )
      .first();

    if (existing) {
      // Update existing user recipe
      await ctx.db.patch(existing._id, {
        status: args.status,
        rating: args.rating,
        notes: args.notes,
        ...(args.status === "cooked" && { cookedAt: Date.now() }),
      });
      return existing._id;
    }

    // Add new recipe to user's collection
    return await ctx.db.insert("userRecipes", {
      ...args,
      addedAt: Date.now(),
      ...(args.status === "cooked" && { cookedAt: Date.now() }),
    });
  },
});

// Get user's recipes by status
export const getUserRecipesByStatus = query({
  args: { 
    userId: v.string(),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const userRecipes = await ctx.db
      .query("userRecipes")
      .withIndex("by_user_status", (q) => 
        q.eq("userId", args.userId).eq("status", args.status)
      )
      .collect();

    // Fetch recipe details for each user recipe
    const recipesWithDetails = await Promise.all(
      userRecipes.map(async (userRecipe) => {
        const recipe = await ctx.db.get(userRecipe.recipeId);
        return {
          ...userRecipe,
          recipe,
        };
      })
    );

    return recipesWithDetails;
  },
});

// Get all user's recipes
export const getAllUserRecipes = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const userRecipes = await ctx.db
      .query("userRecipes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Fetch recipe details for each user recipe
    const recipesWithDetails = await Promise.all(
      userRecipes.map(async (userRecipe) => {
        const recipe = await ctx.db.get(userRecipe.recipeId);
        return {
          ...userRecipe,
          recipe,
        };
      })
    );

    return recipesWithDetails;
  },
});

// Update recipe status (e.g., mark as cooked)
export const updateRecipeStatus = mutation({
  args: {
    userId: v.string(),
    userRecipeId: v.id("userRecipes"),
    status: v.string(),
    rating: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userRecipe = await ctx.db.get(args.userRecipeId);
    
    if (!userRecipe || userRecipe.userId !== args.userId) {
      throw new Error("Recipe not found or access denied");
    }

    await ctx.db.patch(args.userRecipeId, {
      status: args.status,
      rating: args.rating,
      notes: args.notes,
      ...(args.status === "cooked" && { cookedAt: Date.now() }),
    });

    return { success: true };
  },
});

// Remove recipe from user's collection
export const removeFromUserRecipes = mutation({
  args: {
    userId: v.string(),
    userRecipeId: v.id("userRecipes"),
  },
  handler: async (ctx, args) => {
    const userRecipe = await ctx.db.get(args.userRecipeId);
    
    if (!userRecipe || userRecipe.userId !== args.userId) {
      throw new Error("Recipe not found or access denied");
    }

    await ctx.db.delete(args.userRecipeId);
    return { success: true };
  },
}); 