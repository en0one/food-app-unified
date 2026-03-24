import { mutation, query, action } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

// ===== ORGANIC GROWTH SYSTEM =====
// Auto-popula la base de datos de ingredientes globales basándose en uso real

// Tracking de fuentes para source emojis
export const SOURCE_EMOJIS = {
  local: "🏠",      // Ingrediente local/creado por usuario
  spoonacular: "🥄", // De Spoonacular API
  gemini: "🤖",     // Procesado por Gemini AI
  cache: "💾",      // De caché
  fallback: "📦",   // Fallback genérico
  organic: "🌱",    // Crecimiento orgánico (aprendido del uso)
} as const;

// Registrar uso de ingrediente para crecimiento orgánico
export const trackIngredientUsage = mutation({
  args: {
    ingredientName: v.string(),
    userId: v.string(),
    context: v.optional(v.string()), // "recipe_generation", "pantry_add", "search"
  },
  handler: async (ctx, args) => {
    const normalizedName = args.ingredientName.trim().toLowerCase();
    const now = Date.now();

    // Buscar si ya existe en globalIngredients
    const existing = await ctx.db
      .query("globalIngredients")
      .withIndex("by_name", (q) => q.eq("name", normalizedName))
      .first();

    if (existing) {
      // Actualizar timestamp de uso
      await ctx.db.patch(existing._id, {
        updatedAt: now,
        lastUsedAt: now,
        usageCount: (existing.usageCount || 0) + 1,
      });
      return { action: "updated", ingredientId: existing._id };
    }

    // Crear nuevo ingrediente global (orgánico)
    const ingredientId = await ctx.db.insert("globalIngredients", {
      name: normalizedName,
      normalizedName,
      originalName: args.ingredientName,
      category: "uncategorized",
      isCategorized: false,
      source: "organic",
      usageCount: 1,
      firstUsedAt: now,
      lastUsedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    return { action: "created", ingredientId };
  },
});

// Batch tracking para múltiples ingredientes
export const trackIngredientsBatch = mutation({
  args: {
    ingredientNames: v.array(v.string()),
    userId: v.string(),
    context: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const results = [];
    for (const name of args.ingredientNames) {
      const result = await ctx.runMutation(api.organicGrowth.trackIngredientUsage, {
        ingredientName: name,
        userId: args.userId,
        context: args.context,
      });
      results.push({ name, ...result });
    }
    return results;
  },
});

// Obtener ingredientes populares (más usados)
export const getPopularIngredients = query({
  args: {
    limit: v.optional(v.number()),
    minUsageCount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;
    const minUsage = args.minUsageCount || 1;

    const allIngredients = await ctx.db.query("globalIngredients").collect();

    return allIngredients
      .filter((ing) => (ing.usageCount || 0) >= minUsage)
      .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))
      .slice(0, limit);
  },
});

// Obtener ingredientes orgánicos sin categorizar para procesamiento
export const getUncategorizedOrganicIngredients = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 100;

    const ingredients = await ctx.db
      .query("globalIngredients")
      .withIndex("by_categorized", (q) => q.eq("isCategorized", false))
      .take(limit);

    return ingredients.filter((ing) => ing.source === "organic");
  },
});

// Categorizar ingrediente orgánico con AI
export const categorizeOrganicIngredient = mutation({
  args: {
    ingredientId: v.id("globalIngredients"),
    category: v.string(),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    await ctx.db.patch(args.ingredientId, {
      category: args.category,
      icon: args.icon,
      color: args.color,
      isCategorized: true,
      categorizedAt: now,
      updatedAt: now,
    });

    return { success: true, ingredientId: args.ingredientId };
  },
});

// Estadísticas de crecimiento orgánico
export const getOrganicGrowthStats = query({
  args: {},
  handler: async (ctx) => {
    const allIngredients = await ctx.db.query("globalIngredients").collect();

    const organic = allIngredients.filter((ing) => ing.source === "organic");
    const categorized = organic.filter((ing) => ing.isCategorized);
    const uncategorized = organic.filter((ing) => !ing.isCategorized);

    const byCategory = categorized.reduce((acc, ing) => {
      const cat = ing.category || "unknown";
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const totalUsage = organic.reduce((sum, ing) => sum + (ing.usageCount || 0), 0);

    return {
      totalOrganic: organic.length,
      categorized: categorized.length,
      uncategorized: uncategorized.length,
      categorizationRate: organic.length > 0 ? categorized.length / organic.length : 0,
      byCategory,
      totalUsage,
      averageUsagePerIngredient: organic.length > 0 ? totalUsage / organic.length : 0,
    };
  },
});

// Buscar sugerencias de ingredientes basadas en popularidad
export const getIngredientSuggestions = query({
  args: {
    query: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const searchQuery = args.query.toLowerCase().trim();
    const limit = args.limit || 10;

    if (searchQuery.length < 2) {
      return [];
    }

    const allIngredients = await ctx.db.query("globalIngredients").collect();

    const matches = allIngredients
      .filter((ing) =>
        ing.name.includes(searchQuery) ||
        (ing.normalizedName && ing.normalizedName.includes(searchQuery))
      )
      .sort((a, b) => {
        // Priorizar coincidencias exactas al inicio
        const aStartsWith = a.name.startsWith(searchQuery);
        const bStartsWith = b.name.startsWith(searchQuery);
        if (aStartsWith && !bStartsWith) return -1;
        if (!aStartsWith && bStartsWith) return 1;

        // Luego por popularidad (usageCount)
        return (b.usageCount || 0) - (a.usageCount || 0);
      })
      .slice(0, limit);

    return matches.map((ing) => ({
      ...ing,
      sourceEmoji: SOURCE_EMOJIS[ing.source as keyof typeof SOURCE_EMOJIS] || "📦",
    }));
  },
});

// ===== SOURCE TRACKING PARA RECETAS =====

// Tracking de fuente para recetas generadas
export const trackRecipeSource = mutation({
  args: {
    recipeId: v.id("globalRecipes"),
    source: v.union(
      v.literal("local"),
      v.literal("spoonacular"),
      v.literal("gemini"),
      v.literal("organic"),
      v.literal("fallback")
    ),
    metadata: v.optional(v.record(v.string(), v.any())),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    await ctx.db.patch(args.recipeId, {
      source: args.source,
      sourceMetadata: args.metadata,
      sourceTrackedAt: now,
      updatedAt: now,
    });

    return {
      success: true,
      source: args.source,
      emoji: SOURCE_EMOJIS[args.source],
    };
  },
});

// Obtener recetas con source tracking
export const getRecipesWithSource = query({
  args: {
    userId: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;

    const userRecipes = await ctx.db
      .query("userRecipes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .take(limit);

    const recipesWithSource = [];
    for (const ur of userRecipes) {
      const recipe = await ctx.db.get(ur.recipeId);
      if (recipe) {
        recipesWithSource.push({
          ...recipe,
          userStatus: ur.status,
          userRating: ur.rating,
          sourceEmoji: SOURCE_EMOJIS[recipe.source as keyof typeof SOURCE_EMOJIS] || "📦",
        });
      }
    }

    return recipesWithSource;
  },
});

// Obtener estadísticas de fuentes de recetas
export const getRecipeSourceStats = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const userRecipes = await ctx.db
      .query("userRecipes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const stats = {
      local: 0,
      spoonacular: 0,
      gemini: 0,
      organic: 0,
      fallback: 0,
      unknown: 0,
    };

    for (const ur of userRecipes) {
      const recipe = await ctx.db.get(ur.recipeId);
      if (recipe?.source) {
        stats[recipe.source as keyof typeof stats]++;
      } else {
        stats.unknown++;
      }
    }

    return stats;
  },
});
