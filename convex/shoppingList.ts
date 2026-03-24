import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Add item to shopping list
export const addShoppingItem = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    category: v.optional(v.string()),
    recipeId: v.optional(v.id("globalRecipes")),
  },
  handler: async (ctx, args) => {
    const itemId = await ctx.db.insert("shoppingList", {
      userId: args.userId,
      name: args.name,
      amount: args.amount,
      unit: args.unit,
      category: args.category || "other",
      purchased: false,
      recipeId: args.recipeId,
      addedAt: Date.now(),
      updatedAt: Date.now(),
    });
    return itemId;
  },
});

// Add multiple items to shopping list (bulk add from recipe)
export const addShoppingItemsFromRecipe = mutation({
  args: {
    userId: v.string(),
    recipeId: v.id("globalRecipes"),
  },
  handler: async (ctx, args) => {
    // Get recipe details
    const recipe = await ctx.db.get(args.recipeId);
    if (!recipe) {
      throw new Error("Recipe not found");
    }

    // Get existing shopping list items for this user
    const existingItems = await ctx.db
      .query("shoppingList")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const existingNames = new Set(existingItems.map(item => item.name.toLowerCase()));
    const addedItems: string[] = [];
    const skippedItems: string[] = [];

    // Add each ingredient from the recipe
    for (const ingredient of recipe.extendedIngredients) {
      const normalizedName = ingredient.name.toLowerCase();

      // Skip if already in shopping list
      if (existingNames.has(normalizedName)) {
        skippedItems.push(ingredient.name);
        continue;
      }

      await ctx.db.insert("shoppingList", {
        userId: args.userId,
        name: ingredient.name,
        amount: ingredient.amount,
        unit: ingredient.unit,
        category: "other", // Could be improved with ingredient categorization
        purchased: false,
        recipeId: args.recipeId,
        addedAt: Date.now(),
        updatedAt: Date.now(),
      });

      addedItems.push(ingredient.name);
      existingNames.add(normalizedName);
    }

    return {
      addedCount: addedItems.length,
      skippedCount: skippedItems.length,
      addedItems,
      skippedItems,
    };
  },
});

// Remove item from shopping list
export const removeShoppingItem = mutation({
  args: {
    userId: v.string(),
    itemId: v.id("shoppingList"),
  },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.itemId);

    if (!item || item.userId !== args.userId) {
      throw new Error("Shopping item not found or access denied");
    }

    await ctx.db.delete(args.itemId);
    return { success: true };
  },
});

// Toggle purchased status
export const togglePurchased = mutation({
  args: {
    userId: v.string(),
    itemId: v.id("shoppingList"),
  },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.itemId);

    if (!item || item.userId !== args.userId) {
      throw new Error("Shopping item not found or access denied");
    }

    await ctx.db.patch(args.itemId, {
      purchased: !item.purchased,
      updatedAt: Date.now(),
    });

    return { success: true, purchased: !item.purchased };
  },
});

// Update shopping item
export const updateShoppingItem = mutation({
  args: {
    userId: v.string(),
    itemId: v.id("shoppingList"),
    name: v.optional(v.string()),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.itemId);

    if (!item || item.userId !== args.userId) {
      throw new Error("Shopping item not found or access denied");
    }

    const updates: Partial<typeof item> = {
      updatedAt: Date.now(),
    };

    if (args.name !== undefined) updates.name = args.name;
    if (args.amount !== undefined) updates.amount = args.amount;
    if (args.unit !== undefined) updates.unit = args.unit;
    if (args.category !== undefined) updates.category = args.category;

    await ctx.db.patch(args.itemId, updates);
    return { success: true };
  },
});

// Get user's shopping list
export const getShoppingList = query({
  args: {
    userId: v.string(),
    includePurchased: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let items;

    if (args.includePurchased === false) {
      // Only get unpurchased items
      items = await ctx.db
        .query("shoppingList")
        .withIndex("by_user_purchased", (q) =>
          q.eq("userId", args.userId).eq("purchased", false)
        )
        .collect();
    } else {
      // Get all items
      items = await ctx.db
        .query("shoppingList")
        .withIndex("by_user", (q) => q.eq("userId", args.userId))
        .collect();
    }

    // Sort by purchased status (unpurchased first), then by category, then by name
    items.sort((a, b) => {
      if (a.purchased !== b.purchased) {
        return a.purchased ? 1 : -1;
      }
      if (a.category !== b.category) {
        return (a.category || "other").localeCompare(b.category || "other");
      }
      return a.name.localeCompare(b.name);
    });

    return items;
  },
});

// Get shopping list grouped by category
export const getShoppingListByCategory = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const items = await ctx.db
      .query("shoppingList")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Group by category
    const grouped: Record<string, typeof items> = {};

    for (const item of items) {
      const category = item.category || "other";
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(item);
    }

    // Sort items within each category (unpurchased first, then by name)
    for (const category in grouped) {
      grouped[category].sort((a, b) => {
        if (a.purchased !== b.purchased) {
          return a.purchased ? 1 : -1;
        }
        return a.name.localeCompare(b.name);
      });
    }

    return grouped;
  },
});

// Clear all purchased items
export const clearPurchasedItems = mutation({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const purchasedItems = await ctx.db
      .query("shoppingList")
      .withIndex("by_user_purchased", (q) =>
        q.eq("userId", args.userId).eq("purchased", true)
      )
      .collect();

    await Promise.all(
      purchasedItems.map((item) => ctx.db.delete(item._id))
    );

    return { deletedCount: purchasedItems.length };
  },
});

// Clear entire shopping list
export const clearShoppingList = mutation({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const items = await ctx.db
      .query("shoppingList")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    await Promise.all(items.map((item) => ctx.db.delete(item._id)));

    return { deletedCount: items.length };
  },
});

// Get shopping list stats
export const getShoppingListStats = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const items = await ctx.db
      .query("shoppingList")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const total = items.length;
    const purchased = items.filter((item) => item.purchased).length;
    const remaining = total - purchased;

    return {
      total,
      purchased,
      remaining,
      progress: total > 0 ? Math.round((purchased / total) * 100) : 0,
    };
  },
});
