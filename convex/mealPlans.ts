import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Helper function to get start of day timestamp
function getStartOfDay(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

// Helper function to get start of week (Sunday)
function getStartOfWeek(timestamp: number): number {
  const date = new Date(timestamp);
  const day = date.getDay();
  const diff = date.getDate() - day;
  const sunday = new Date(date.setDate(diff));
  sunday.setHours(0, 0, 0, 0);
  return sunday.getTime();
}

// Helper function to get start of month
function getStartOfMonth(timestamp: number): number {
  const date = new Date(timestamp);
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

// Create or update a meal plan entry
export const createMealPlan = mutation({
  args: {
    userId: v.string(),
    date: v.number(),
    recipeId: v.id("globalRecipes"),
    mealType: v.string(), // "breakfast", "lunch", "dinner", "snack"
    servings: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const startOfDay = getStartOfDay(args.date);

    // Check if there's already a meal plan for this date/meal type
    const existing = await ctx.db
      .query("mealPlans")
      .withIndex("by_user_date_meal", (q) =>
        q.eq("userId", args.userId).eq("date", startOfDay).eq("mealType", args.mealType)
      )
      .first();

    if (existing) {
      // Update existing meal plan
      await ctx.db.patch(existing._id, {
        recipeId: args.recipeId,
        servings: args.servings,
        notes: args.notes,
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    // Create new meal plan
    const mealPlanId = await ctx.db.insert("mealPlans", {
      userId: args.userId,
      date: startOfDay,
      recipeId: args.recipeId,
      mealType: args.mealType,
      servings: args.servings || 4,
      notes: args.notes,
      addedAt: Date.now(),
      updatedAt: Date.now(),
    });

    return mealPlanId;
  },
});

// Remove a meal plan entry
export const removeMealPlan = mutation({
  args: {
    userId: v.string(),
    mealPlanId: v.id("mealPlans"),
  },
  handler: async (ctx, args) => {
    const mealPlan = await ctx.db.get(args.mealPlanId);

    if (!mealPlan || mealPlan.userId !== args.userId) {
      throw new Error("Meal plan not found or access denied");
    }

    await ctx.db.delete(args.mealPlanId);
    return { success: true };
  },
});

// Get meal plans for a specific date
export const getMealPlansByDate = query({
  args: {
    userId: v.string(),
    date: v.number(),
  },
  handler: async (ctx, args) => {
    const startOfDay = getStartOfDay(args.date);

    const mealPlans = await ctx.db
      .query("mealPlans")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId).eq("date", startOfDay)
      )
      .collect();

    // Fetch recipe details for each meal plan
    const mealPlansWithRecipes = await Promise.all(
      mealPlans.map(async (plan) => {
        const recipe = await ctx.db.get(plan.recipeId);
        return {
          ...plan,
          recipe,
        };
      })
    );

    return mealPlansWithRecipes;
  },
});

// Get weekly meal plan
export const getWeeklyPlan = query({
  args: {
    userId: v.string(),
    weekStart: v.optional(v.number()), // If not provided, uses current week
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const weekStart = args.weekStart ? getStartOfWeek(args.weekStart) : getStartOfWeek(now);
    const weekEnd = weekStart + 7 * 24 * 60 * 60 * 1000; // 7 days later

    const mealPlans = await ctx.db
      .query("mealPlans")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId)
      )
      .filter((q) => q.gte(q.field("date"), weekStart) && q.lt(q.field("date"), weekEnd))
      .collect();

    // Fetch recipe details for each meal plan
    const mealPlansWithRecipes = await Promise.all(
      mealPlans.map(async (plan) => {
        const recipe = await ctx.db.get(plan.recipeId);
        return {
          ...plan,
          recipe,
        };
      })
    );

    // Group by day
    const days: Record<string, typeof mealPlansWithRecipes> = {};
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    // Initialize all days of the week
    for (let i = 0; i < 7; i++) {
      const dayTimestamp = weekStart + i * 24 * 60 * 60 * 1000;
      const dayName = dayNames[i];
      days[dayName] = [];
    }

    // Group meal plans by day
    for (const plan of mealPlansWithRecipes) {
      const dayIndex = new Date(plan.date).getDay();
      const dayName = dayNames[dayIndex];
      if (!days[dayName]) {
        days[dayName] = [];
      }
      days[dayName].push(plan);
    }

    // Sort meals within each day by meal type
    const mealTypeOrder = { breakfast: 1, lunch: 2, dinner: 3, snack: 4 };
    for (const day in days) {
      days[day].sort((a, b) => {
        return (mealTypeOrder[a.mealType as keyof typeof mealTypeOrder] || 5) -
               (mealTypeOrder[b.mealType as keyof typeof mealTypeOrder] || 5);
      });
    }

    return {
      weekStart,
      weekEnd,
      days,
    };
  },
});

// Get monthly meal plan
export const getMonthlyPlan = query({
  args: {
    userId: v.string(),
    monthStart: v.optional(v.number()), // If not provided, uses current month
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const monthStart = args.monthStart ? getStartOfMonth(args.monthStart) : getStartOfMonth(now);

    // Calculate month end
    const monthEnd = new Date(monthStart);
    monthEnd.setMonth(monthEnd.getMonth() + 1);
    const monthEndTimestamp = monthEnd.getTime();

    const mealPlans = await ctx.db
      .query("mealPlans")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId)
      )
      .filter((q) => q.gte(q.field("date"), monthStart) && q.lt(q.field("date"), monthEndTimestamp))
      .collect();

    // Fetch recipe details for each meal plan
    const mealPlansWithRecipes = await Promise.all(
      mealPlans.map(async (plan) => {
        const recipe = await ctx.db.get(plan.recipeId);
        return {
          ...plan,
          recipe,
        };
      })
    );

    // Group by day of month
    const days: Record<number, typeof mealPlansWithRecipes> = {};

    for (const plan of mealPlansWithRecipes) {
      const dayOfMonth = new Date(plan.date).getDate();
      if (!days[dayOfMonth]) {
        days[dayOfMonth] = [];
      }
      days[dayOfMonth].push(plan);
    }

    return {
      monthStart,
      monthEnd: monthEndTimestamp,
      days,
    };
  },
});

// Get all meal plans for a user
export const getAllMealPlans = query({
  args: {
    userId: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("mealPlans")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId));

    const mealPlans = await query.collect();

    // Fetch recipe details for each meal plan
    const mealPlansWithRecipes = await Promise.all(
      mealPlans.map(async (plan) => {
        const recipe = await ctx.db.get(plan.recipeId);
        return {
          ...plan,
          recipe,
        };
      })
    );

    // Sort by date
    mealPlansWithRecipes.sort((a, b) => a.date - b.date);

    // Apply limit if provided
    if (args.limit) {
      return mealPlansWithRecipes.slice(0, args.limit);
    }

    return mealPlansWithRecipes;
  },
});

// Update meal plan
export const updateMealPlan = mutation({
  args: {
    userId: v.string(),
    mealPlanId: v.id("mealPlans"),
    recipeId: v.optional(v.id("globalRecipes")),
    mealType: v.optional(v.string()),
    servings: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const mealPlan = await ctx.db.get(args.mealPlanId);

    if (!mealPlan || mealPlan.userId !== args.userId) {
      throw new Error("Meal plan not found or access denied");
    }

    const updates: Partial<typeof mealPlan> = {
      updatedAt: Date.now(),
    };

    if (args.recipeId !== undefined) updates.recipeId = args.recipeId;
    if (args.mealType !== undefined) updates.mealType = args.mealType;
    if (args.servings !== undefined) updates.servings = args.servings;
    if (args.notes !== undefined) updates.notes = args.notes;

    await ctx.db.patch(args.mealPlanId, updates);
    return { success: true };
  },
});

// Generate shopping list from meal plan
export const generateShoppingListFromMealPlan = mutation({
  args: {
    userId: v.string(),
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    // Get meal plans in the date range
    const mealPlans = await ctx.db
      .query("mealPlans")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId)
      )
      .filter((q) => q.gte(q.field("date"), args.startDate) && q.lte(q.field("date"), args.endDate))
      .collect();

    if (mealPlans.length === 0) {
      return { addedCount: 0, message: "No meal plans found in the selected date range" };
    }

    // Get existing shopping list items
    const existingItems = await ctx.db
      .query("shoppingList")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const existingNames = new Set(existingItems.map(item => item.name.toLowerCase()));
    const ingredientsMap = new Map<string, { amount: number; unit: string; recipeId: string }>();

    // Collect ingredients from all meal plans
    for (const plan of mealPlans) {
      const recipe = await ctx.db.get(plan.recipeId);
      if (!recipe) continue;

      const servingsMultiplier = (plan.servings || 4) / recipe.servings;

      for (const ingredient of recipe.extendedIngredients) {
        const normalizedName = ingredient.name.toLowerCase();

        // Skip if already in shopping list
        if (existingNames.has(normalizedName)) {
          continue;
        }

        // Aggregate amounts for the same ingredient
        const existing = ingredientsMap.get(normalizedName);
        if (existing) {
          // Simple aggregation - in a real app, you'd need unit conversion
          existing.amount += ingredient.amount * servingsMultiplier;
        } else {
          ingredientsMap.set(normalizedName, {
            amount: ingredient.amount * servingsMultiplier,
            unit: ingredient.unit,
            recipeId: plan.recipeId,
          });
        }
      }
    }

    // Add aggregated ingredients to shopping list
    let addedCount = 0;
    for (const [name, data] of ingredientsMap) {
      await ctx.db.insert("shoppingList", {
        userId: args.userId,
        name: name.charAt(0).toUpperCase() + name.slice(1), // Capitalize
        amount: Math.round(data.amount * 100) / 100, // Round to 2 decimals
        unit: data.unit,
        category: "other",
        purchased: false,
        recipeId: data.recipeId as unknown as any, // Type cast for recipe reference
        addedAt: Date.now(),
        updatedAt: Date.now(),
      });
      addedCount++;
    }

    return {
      addedCount,
      message: `Added ${addedCount} ingredients to your shopping list from ${mealPlans.length} meal plans`,
    };
  },
});

// Get meal plan stats
export const getMealPlanStats = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const mealPlans = await ctx.db
      .query("mealPlans")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const now = Date.now();
    const today = getStartOfDay(now);

    // Count by meal type
    const byMealType: Record<string, number> = {};
    const upcomingCount = mealPlans.filter(plan => plan.date >= today).length;
    const pastCount = mealPlans.filter(plan => plan.date < today).length;

    for (const plan of mealPlans) {
      byMealType[plan.mealType] = (byMealType[plan.mealType] || 0) + 1;
    }

    // Get unique dates with meal plans
    const uniqueDates = new Set(mealPlans.map(plan => plan.date));

    return {
      total: mealPlans.length,
      upcoming: upcomingCount,
      past: pastCount,
      uniqueDays: uniqueDates.size,
      byMealType,
    };
  },
});