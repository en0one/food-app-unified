import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Global ingredients cache from Spoonacular API + Organic Growth
  globalIngredients: defineTable({
    spoonacularId: v.optional(v.number()),
    name: v.string(),
    normalizedName: v.optional(v.string()), // For search
    originalName: v.optional(v.string()), // As returned by Spoonacular or user input
    image: v.optional(v.string()), // Spoonacular image URL
    category: v.string(), // vegetables, fruits, dairy, etc. or "uncategorized"
    possibleUnits: v.optional(v.array(v.string())), // ["cups", "grams", "pieces"]
    icon: v.optional(v.string()), // Emoji icon for UI
    color: v.optional(v.string()), // Color for UI
    nutrition: v.optional(v.object({
      calories: v.number(),
      protein: v.number(),
      fat: v.number(),
      carbs: v.number(),
    })),
    // Source tracking
    source: v.optional(v.union(
      v.literal("local"),
      v.literal("spoonacular"),
      v.literal("gemini"),
      v.literal("cache"),
      v.literal("fallback"),
      v.literal("organic") // Organic growth source
    )),
    isCategorized: v.optional(v.boolean()), // For organic growth tracking
    isCustom: v.optional(v.boolean()), // User-created ingredient
    // Organic growth fields
    usageCount: v.optional(v.number()), // How many times used
    firstUsedAt: v.optional(v.number()),
    lastUsedAt: v.optional(v.number()),
    categorizedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_spoonacular_id", ["spoonacularId"])
    .index("by_name", ["name"])
    .index("by_category", ["category"])
    .index("by_custom", ["isCustom"])
    .index("by_categorized", ["isCategorized"])
    .index("by_source", ["source"])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["category"]
    }),

  // Global recipes cache from APIs
  globalRecipes: defineTable({
    spoonacularId: v.optional(v.number()),
    geminiHash: v.optional(v.string()), // Hash of ingredients used for Gemini generation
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
    diets: v.array(v.string()), // vegetarian, vegan, gluten-free, etc.
    healthScore: v.optional(v.number()),
    difficulty: v.optional(v.union(v.literal("fácil"), v.literal("medio"), v.literal("difícil"))),
    tags: v.optional(v.array(v.string())),
    // Source tracking
    source: v.optional(v.union(
      v.literal("local"),
      v.literal("spoonacular"),
      v.literal("gemini"),
      v.literal("organic"),
      v.literal("fallback")
    )),
    sourceApi: v.string(), // "spoonacular" | "gemini"
    sourceMetadata: v.optional(v.record(v.string(), v.any())),
    sourceTrackedAt: v.optional(v.number()),
    geminiPrompt: v.optional(v.string()), // Store the prompt used to generate AI recipes
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_spoonacular_id", ["spoonacularId"])
    .index("by_gemini_hash", ["geminiHash"])
    .index("by_source_api", ["sourceApi"])
    .index("by_difficulty", ["difficulty"])
    .index("by_source", ["source"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["cuisines", "diets", "dishTypes"]
    }),

  // User's personal pantry
  userPantry: defineTable({
    userId: v.string(),
    ingredientId: v.id("globalIngredients"),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    quantity: v.optional(v.string()), // Alternative quantity representation
    expirationDate: v.optional(v.number()),
    addedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_ingredient", ["userId", "ingredientId"])
    .index("by_ingredient", ["ingredientId"]),

  // User's recipe lists
  userRecipes: defineTable({
    userId: v.string(),
    recipeId: v.id("globalRecipes"),
    status: v.string(), // "to_cook", "cooked", "favorite"
    isCooked: v.optional(v.boolean()),
    rating: v.optional(v.number()), // 1-5 stars
    review: v.optional(v.string()),
    notes: v.optional(v.string()),
    cookedAt: v.optional(v.number()),
    plannedDate: v.optional(v.number()),
    addedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_status", ["userId", "status"])
    .index("by_user_recipe", ["userId", "recipeId"])
    .index("by_user_cooked", ["userId", "isCooked"])
    .index("by_recipe", ["recipeId"]),

  // User ratings for recipes (separate table for analytics)
  userRatings: defineTable({
    userId: v.string(),
    recipeId: v.id("globalRecipes"),
    rating: v.number(), // 1-5 stars
    review: v.optional(v.string()),
    ratedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_recipe", ["recipeId"])
    .index("by_user_recipe", ["userId", "recipeId"])
    .index("by_rating", ["rating"]),

  // Users table
  users: defineTable({
    clerkId: v.string(), // Using Clerk for auth
    email: v.string(),
    name: v.string(),
    avatar: v.optional(v.string()),
    preferences: v.optional(v.object({
      dietaryRestrictions: v.array(v.string()),
      preferredCuisines: v.array(v.string()),
      allergies: v.array(v.string()),
      preferredDifficulty: v.optional(v.union(v.literal("fácil"), v.literal("medio"), v.literal("difícil"))),
      maxPrepTime: v.optional(v.number()),
      favoriteCategories: v.optional(v.array(v.string())),
      preferredOrigins: v.optional(v.array(v.string())),
      spiceTolerance: v.optional(v.union(v.literal("bajo"), v.literal("medio"), v.literal("alto"))),
    })),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"]),

  // Recipe generation history (for analytics and caching)
  recipeGenerations: defineTable({
    userId: v.string(),
    ingredientIds: v.array(v.id("globalIngredients")), // Ingredients used for generation
    generatedRecipeIds: v.array(v.id("globalRecipes")), // Recipes that were generated
    generationType: v.union(v.literal("spoonacular"), v.literal("ai"), v.literal("hybrid")),
    prompt: v.optional(v.string()), // AI prompt used
    generatedAt: v.number(),
    // Success metrics
    recipesAccepted: v.optional(v.number()), // How many recipes user added to list
    avgRating: v.optional(v.number()), // Average rating of generated recipes
  })
    .index("by_user", ["userId"])
    .index("by_generated_at", ["generatedAt"])
    .index("by_type", ["generationType"]),

  // Cache tracking for API optimization
  apiUsageLog: defineTable({
    apiName: v.string(), // "spoonacular" | "gemini"
    endpoint: v.string(),
    queryHash: v.string(), // Hash of the query parameters
    requestCount: v.number(),
    lastUsed: v.number(),
    createdAt: v.number(),
  })
    .index("by_api_endpoint", ["apiName", "endpoint"])
    .index("by_query_hash", ["queryHash"])
    .index("by_last_used", ["lastUsed"]),

  // Shopping list for users
  shoppingList: defineTable({
    userId: v.string(),
    name: v.string(),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    category: v.string(), // "produce", "dairy", "meat", etc.
    purchased: v.boolean(),
    recipeId: v.optional(v.id("globalRecipes")),
    addedAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_purchased", ["userId", "purchased"])
    .index("by_category", ["category"]),

  // Meal planning for users
  mealPlans: defineTable({
    userId: v.string(),
    recipeId: v.id("globalRecipes"),
    date: v.number(), // Unix timestamp for the day
    mealType: v.string(), // "breakfast", "lunch", "dinner", "snack"
    servings: v.optional(v.number()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "date"])
    .index("by_date", ["date"]),
});
