// Basic types for the Recetify application

export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  tags: string[];
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

// Convex-based types for optimized data storage
export interface GlobalIngredient {
  _id: string;
  spoonacularId: number;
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
  createdAt: number;
  updatedAt: number;
}

export interface GlobalRecipe {
  _id: string;
  spoonacularId?: number;
  geminiHash?: string;
  title: string;
  image: string;
  servings: number;
  readyInMinutes: number;
  summary: string;
  instructions: string[];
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
  sourceApi: 'spoonacular' | 'gemini';
  createdAt: number;
  updatedAt: number;
}

export interface UserPantryItem {
  _id: string;
  userId: string;
  ingredientId: string;
  amount?: number;
  unit?: string;
  expirationDate?: number;
  addedAt: number;
  ingredient?: GlobalIngredient;
}

export interface UserRecipe {
  _id: string;
  userId: string;
  recipeId: string;
  status: 'to_cook' | 'cooked' | 'favorite';
  rating?: number; // 1-5 stars
  notes?: string;
  cookedAt?: number;
  addedAt: number;
  recipe?: GlobalRecipe;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecipeCategory {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface RecipeReview {
  id: string;
  recipeId: string;
  userId: string;
  rating: number; // 1-5
  comment: string;
  createdAt: Date;
} 