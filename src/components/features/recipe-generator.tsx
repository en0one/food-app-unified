"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChefHat, Clock, Users, Star, Sparkles, Heart, BookOpen, Trash2, Settings } from "lucide-react";
import { findRecipesByIngredients } from "@/lib/spoonacular-client";
import { RecipeStore } from "@/lib/recipe-store";
import { GlobalRecipe } from "@/types";
import { RecipeDetailDialog } from "./recipe-detail-dialog";

interface RecipeGeneratorProps {
  userId: string | null;
}

export function RecipeGenerator({ userId }: RecipeGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedRecipes, setGeneratedRecipes] = useState<GlobalRecipe[]>([]);
  const [apiSource, setApiSource] = useState<"cache" | "api" | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<GlobalRecipe | null>(null);
  
  // Meal type selection
  const [selectedMealTypes, setSelectedMealTypes] = useState({
    breakfast: true,
    lunch: true,
    dinner: true
  });
  
  // Cargar recetas guardadas al montar el componente
  useEffect(() => {
    const savedRecipes = RecipeStore.getGeneratedRecipes(userId);
    if (savedRecipes.length > 0) {
      setGeneratedRecipes(savedRecipes);
      setApiSource("cache");
    }
  }, [userId]);

  // Convex queries and mutations - skip if no userId
  const userPantry = useQuery(api.ingredients.getUserPantry, userId ? { userId } : "skip");
  const addToUserRecipes = useMutation(api.recipes.addToUserRecipes);
  
  // New diverse recipe generation
  const generateDiverseRecipes = useAction(api.actions.generateDiverseRecipes);

  // Get ingredients from pantry for recipe generation
  const getIngredientNames = (): string[] => {
    if (!userPantry) return [];
    return userPantry
      .filter(item => item.ingredient)
      .map(item => item.ingredient!.name);
  };

  // Toggle meal type selection
  const toggleMealType = (mealType: keyof typeof selectedMealTypes) => {
    setSelectedMealTypes(prev => ({
      ...prev,
      [mealType]: !prev[mealType]
    }));
  };

  // Generate diverse recipes with meal types
  const handleGenerateRecipes = async () => {
    if (!userId) {
      alert("Please sign in to generate recipes!");
      return;
    }
    
    const ingredientNames = getIngredientNames();
    
    if (ingredientNames.length === 0) {
      alert("Please add some ingredients to your pantry first!");
      return;
    }

    const selectedTypes = Object.entries(selectedMealTypes)
      .filter(([, selected]) => selected)
      .map(([type]) => type);

    if (selectedTypes.length === 0) {
      alert("Please select at least one meal type!");
      return;
    }

    setIsGenerating(true);
    setGeneratedRecipes([]);
    setApiSource(null);

    try {
      console.log(`🚀 Generating diverse recipes for: ${selectedTypes.join(', ')}`);
      
      // First try to get existing recipes from Spoonacular
      const spoonacularResult = await findRecipesByIngredients(ingredientNames, userId);
      let allRecipes = spoonacularResult.recipes || [];
      
      // Always use Gemini to generate more diverse recipes with meal types
      console.log("🤖 Generating diverse recipes with Gemini...");
      const geminiResult = await generateDiverseRecipes({
        ingredients: ingredientNames,
        mealTypes: selectedTypes,
        targetCount: 15, // Target 15 recipes
        userId
      });
      
      // Combine and limit to 15 recipes
      allRecipes = [...allRecipes, ...geminiResult.recipes];
      allRecipes = allRecipes.slice(0, 15);

      setGeneratedRecipes(allRecipes as GlobalRecipe[]);
      setApiSource("api");
      
      // Save recipes to localStorage
      if (allRecipes.length > 0) {
        RecipeStore.saveGeneratedRecipes(userId, allRecipes as GlobalRecipe[]);
      }
      
      if (allRecipes.length === 0) {
        alert("No recipes found with your current ingredients. Try adding more ingredients!");
      }

    } catch (error) {
      console.error("Error generating recipes:", error);
      alert("Error generating recipes. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Add recipe to user's collection
  const handleAddToCollection = async (recipe: GlobalRecipe, status: 'to_cook' | 'favorite') => {
    if (!userId) {
      alert("Please sign in to add recipes to your collection!");
      return;
    }
    try {
      await addToUserRecipes({
        userId,
        recipeId: recipe._id as string,
        status,
      });
      
      alert(`Recipe added to your ${status === 'to_cook' ? 'cooking list' : 'favorites'}!`);
    } catch (error) {
      console.error("Error adding recipe to collection:", error);
      alert("Error adding recipe. Please try again.");
    }
  };
  
  // Clear generated recipes
  const handleClearRecipes = () => {
    setGeneratedRecipes([]);
    setApiSource(null);
    RecipeStore.clearGeneratedRecipes(userId);
  };

  // Get source badge info
  const getSourceBadge = () => {
    if (!apiSource) return null;
    
    const sourceConfig = {
      cache: { label: "📦 From Cache", variant: "default" as const },
      api: { label: "🌐 Freshly Generated", variant: "secondary" as const },
    };
    
    return sourceConfig[apiSource];
  };

  const ingredientNames = getIngredientNames();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          🍳 Recipe Generator
        </h2>
        <p className="text-gray-600">
          Generate delicious recipes using your pantry ingredients
        </p>
      </div>

      {/* Generation Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChefHat className="w-5 h-5" />
            Generate Recipes
          </CardTitle>
          <CardDescription>
            Create recipes using {ingredientNames.length} ingredients from your pantry
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Available Ingredients */}
          {ingredientNames.length > 0 ? (
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-3">Available Ingredients:</h4>
              <div className="flex flex-wrap gap-2">
                {ingredientNames.map((ingredient, index) => (
                  <Badge key={index} variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    {ingredient}
                  </Badge>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <ChefHat className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No ingredients in your pantry</p>
              <p className="text-sm text-gray-400">Add some ingredients first to generate recipes</p>
            </div>
          )}

          {/* Meal Type Selection */}
          {ingredientNames.length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Select Meal Types
              </h4>
              <div className="flex flex-wrap gap-3">
                {Object.entries(selectedMealTypes).map(([mealType, isSelected]) => (
                  <label key={mealType} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleMealType(mealType as keyof typeof selectedMealTypes)}
                      className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                    />
                    <span className="capitalize font-medium text-gray-700">
                      {mealType === 'breakfast' ? '🌅 Breakfast' : 
                       mealType === 'lunch' ? '☀️ Lunch' : 
                       '🌙 Dinner'}
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-2">
                We'll generate ~15 recipes (3 servings each) across your selected meal types
              </p>
            </div>
          )}

          {/* Generate Button */}
          <Button
            onClick={handleGenerateRecipes}
            disabled={isGenerating || ingredientNames.length === 0}
            className="w-full bg-orange-500 hover:bg-orange-600"
            size="lg"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generating Diverse Recipes...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate 15 Diverse Recipes
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Recipes */}
      {generatedRecipes.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Generated Recipes ({generatedRecipes.length})
              </CardTitle>
              <div className="flex items-center gap-2">
                {getSourceBadge() && (
                  <Badge variant={getSourceBadge()!.variant}>
                    {getSourceBadge()!.label}
                  </Badge>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleClearRecipes}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Clear
                </Button>
              </div>
            </div>
            <CardDescription>
              Click on any recipe to view full details, ingredients, and instructions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {generatedRecipes.map((recipe) => (
                <div
                  key={recipe._id}
                  onClick={() => setSelectedRecipe(recipe)}
                  className="border rounded-lg p-4 hover:shadow-lg transition-all duration-200 bg-white cursor-pointer hover:scale-105 h-[400px] flex flex-col"
                >
                  {/* Recipe Image */}
                  <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden flex-shrink-0">
                    <img
                      src={recipe.image || "/placeholder-recipe.svg"}
                      alt={recipe.title || "Recipe"}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Recipe Info - Flex grow to fill space */}
                  <div className="space-y-2 flex-grow flex flex-col">
                    <h3 className="font-semibold text-sm line-clamp-2 flex-shrink-0">{recipe.title || "Delicious Recipe"}</h3>
                    
                    {/* Metadata */}
                    <div className="flex items-center gap-3 text-xs text-gray-600 flex-shrink-0">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {recipe.readyInMinutes || 30}min
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {recipe.servings || 3}
                      </div>
                      {recipe.healthScore && (
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          {recipe.healthScore}
                        </div>
                      )}
                    </div>

                    {/* Nutrition Summary */}
                    {recipe.nutrition && (
                      <div className="bg-gray-50 rounded p-2 text-xs flex-shrink-0">
                        <div className="grid grid-cols-2 gap-1">
                          <span><strong>Cals:</strong> {Math.round(recipe.nutrition.calories / (recipe.servings || 3))}</span>
                          <span><strong>Protein:</strong> {Math.round(recipe.nutrition.protein / (recipe.servings || 3))}g</span>
                          <span><strong>Carbs:</strong> {Math.round(recipe.nutrition.carbs / (recipe.servings || 3))}g</span>
                          <span><strong>Fat:</strong> {Math.round(recipe.nutrition.fat / (recipe.servings || 3))}g</span>
                        </div>
                      </div>
                    )}

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 flex-shrink-0">
                      {recipe.dishTypes && recipe.dishTypes.length > 0 ? (
                        recipe.dishTypes.slice(0, 2).map((type) => (
                          <Badge key={type} variant="secondary" className="text-xs px-2 py-0.5">
                            {type}
                          </Badge>
                        ))
                      ) : (
                        <Badge variant="secondary" className="text-xs px-2 py-0.5">
                          General
                        </Badge>
                      )}
                    </div>

                    {/* Action Buttons - Always at bottom */}
                    <div className="flex gap-2 pt-2 mt-auto">
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCollection(recipe, 'to_cook');
                        }}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-xs"
                      >
                        <BookOpen className="w-3 h-3 mr-1" />
                        Cook
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCollection(recipe, 'favorite');
                        }}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Heart className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recipe Detail Dialog */}
      <RecipeDetailDialog
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        onAddToCollection={handleAddToCollection}
      />
    </div>
  );
} 