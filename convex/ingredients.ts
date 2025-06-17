import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Search ingredient locally first, then fallback to Spoonacular
export const searchIngredient = query({
  args: { 
    query: v.string(),
    userId: v.optional(v.string()) 
  },
  handler: async (ctx, args) => {
    // First, search in local cache
    const localResults = await ctx.db
      .query("globalIngredients")
      .withSearchIndex("search_name", (q) => 
        q.search("name", args.query)
      )
      .take(10);

    if (localResults.length > 0) {
      console.log(`Found ${localResults.length} local ingredients for "${args.query}"`);
      return {
        ingredients: localResults,
        source: "local" as const,
        needsApiCall: false
      };
    }

    // If no local results, indicate API call is needed
    return {
      ingredients: [],
      source: "api_needed" as const,
      needsApiCall: true
    };
  },
});

// Get ingredient by Spoonacular ID (used after API call)
export const getIngredientBySpoonacularId = query({
  args: { spoonacularId: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("globalIngredients")
      .withIndex("by_spoonacular_id", (q) => 
        q.eq("spoonacularId", args.spoonacularId)
      )
      .first();
  },
});

// Cache ingredient from Spoonacular API response
export const cacheIngredientFromApi = mutation({
  args: {
    spoonacularId: v.number(),
    name: v.string(),
    originalName: v.string(),
    image: v.string(),
    category: v.string(),
    possibleUnits: v.array(v.string()),
    nutrition: v.optional(v.object({
      calories: v.number(),
      protein: v.number(),
      fat: v.number(),
      carbs: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    // Check if ingredient already exists
    const existing = await ctx.db
      .query("globalIngredients")
      .withIndex("by_spoonacular_id", (q) => 
        q.eq("spoonacularId", args.spoonacularId)
      )
      .first();

    if (existing) {
      // Update existing ingredient
      await ctx.db.patch(existing._id, {
        ...args,
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    // Create new ingredient cache entry
    const ingredientId = await ctx.db.insert("globalIngredients", {
      ...args,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    console.log(`Cached new ingredient: ${args.name} (ID: ${args.spoonacularId})`);
    return ingredientId;
  },
});

// Add ingredient to user's pantry
export const addToUserPantry = mutation({
  args: {
    userId: v.string(),
    ingredientId: v.id("globalIngredients"),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    expirationDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Check if ingredient already exists in user's pantry
    const existing = await ctx.db
      .query("userPantry")
      .withIndex("by_user_ingredient", (q) => 
        q.eq("userId", args.userId).eq("ingredientId", args.ingredientId)
      )
      .first();

    if (existing) {
      // Update existing pantry item
      await ctx.db.patch(existing._id, {
        amount: args.amount,
        unit: args.unit,
        expirationDate: args.expirationDate,
      });
      return existing._id;
    }

    // Add new item to pantry
    return await ctx.db.insert("userPantry", {
      ...args,
      addedAt: Date.now(),
    });
  },
});

// Get user's pantry with ingredient details
export const getUserPantry = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const pantryItems = await ctx.db
      .query("userPantry")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Fetch ingredient details for each pantry item
    const pantryWithIngredients = await Promise.all(
      pantryItems.map(async (item) => {
        const ingredient = await ctx.db.get(item.ingredientId);
        return {
          ...item,
          ingredient,
        };
      })
    );

    return pantryWithIngredients;
  },
});

// Remove ingredient from user's pantry
export const removeFromUserPantry = mutation({
  args: {
    userId: v.string(),
    pantryItemId: v.id("userPantry"),
  },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.pantryItemId);
    
    if (!item || item.userId !== args.userId) {
      throw new Error("Pantry item not found or access denied");
    }

    await ctx.db.delete(args.pantryItemId);
    return { success: true };
  },
});

// Remove all ingredients from user's pantry
export const clearUserPantry = mutation({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const pantryItems = await ctx.db
      .query("userPantry")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Delete all pantry items for this user
    await Promise.all(
      pantryItems.map(item => ctx.db.delete(item._id))
    );

    console.log(`Cleared ${pantryItems.length} ingredients from user ${args.userId}'s pantry`);
    return { success: true, deletedCount: pantryItems.length };
  },
});

// Log API usage for monitoring
export const logApiUsage = mutation({
  args: {
    apiName: v.string(),
    endpoint: v.string(),
    queryHash: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("apiUsageLog")
      .withIndex("by_query_hash", (q) => q.eq("queryHash", args.queryHash))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        requestCount: existing.requestCount + 1,
        lastUsed: Date.now(),
      });
    } else {
      await ctx.db.insert("apiUsageLog", {
        ...args,
        requestCount: 1,
        lastUsed: Date.now(),
        createdAt: Date.now(),
      });
    }
  },
}); 