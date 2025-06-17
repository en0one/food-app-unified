import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Global ingredients cache from Spoonacular API
  globalIngredients: defineTable({
    spoonacularId: v.number(),
    name: v.string(),
    originalName: v.string(), // As returned by Spoonacular
    image: v.string(), // Spoonacular image URL
    category: v.string(), // vegetables, fruits, dairy, etc.
    possibleUnits: v.array(v.string()), // ["cups", "grams", "pieces"]
    nutrition: v.optional(v.object({
      calories: v.number(),
      protein: v.number(),
      fat: v.number(),
      carbs: v.number(),
    })),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_spoonacular_id", ["spoonacularId"])
    .index("by_name", ["name"])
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
    sourceApi: v.string(), // "spoonacular" | "gemini"
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_spoonacular_id", ["spoonacularId"])
    .index("by_gemini_hash", ["geminiHash"])
    .index("by_source_api", ["sourceApi"])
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
    expirationDate: v.optional(v.number()),
    addedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_ingredient", ["userId", "ingredientId"]),

  // User's recipe lists
  userRecipes: defineTable({
    userId: v.string(),
    recipeId: v.id("globalRecipes"),
    status: v.string(), // "to_cook", "cooked", "favorite"
    rating: v.optional(v.number()), // 1-5 stars
    notes: v.optional(v.string()),
    cookedAt: v.optional(v.number()),
    addedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_status", ["userId", "status"])
    .index("by_user_recipe", ["userId", "recipeId"]),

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
    })),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"]),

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
}); 