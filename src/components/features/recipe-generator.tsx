"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChefHat, Clock, Users, Star, Sparkles, Heart, BookOpen, Trash2 } from "lucide-react";
import { findRecipesByIngredients } from "@/lib/spoonacular-client";
import { generateRecipeWithGemini, shouldUseGeminiFallback } from "@/lib/gemini";
import { RecipeStore } from "@/lib/recipe-store";
import { useTranslation } from "@/lib/i18n";
import { GlobalRecipe } from "@/types";

interface RecipeGeneratorProps {
  userId: string;
}

export function RecipeGenerator({ userId }: RecipeGeneratorProps) {
  const { t } = useTranslation();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedRecipes, setGeneratedRecipes] = useState<GlobalRecipe[]>([]);
  const [apiSource, setApiSource] = useState<"cache" | "api" | null>(null);
  
  // Cargar recetas guardadas al montar el componente
  useEffect(() => {
    const savedRecipes = RecipeStore.getGeneratedRecipes(userId);
    if (savedRecipes.length > 0) {
      setGeneratedRecipes(savedRecipes);
      setApiSource("cache");
    }
  }, [userId]);

  // Convex queries and mutations
  const userPantry = useQuery(api.ingredients.getUserPantry, { userId });
  const addToUserRecipes = useMutation(api.recipes.addToUserRecipes);

  // Get ingredients from pantry for recipe generation
  const getIngredientNames = (): string[] => {
    if (!userPantry) return [];
    return userPantry
      .filter(item => item.ingredient)
      .map(item => item.ingredient!.name);
  };

  // Generate recipes using available ingredients
  const handleGenerateRecipes = async () => {
    const ingredientNames = getIngredientNames();
    
    if (ingredientNames.length === 0) {
      alert("Please add some ingredients to your pantry first!");
      return;
    }

    setIsGenerating(true);
    setGeneratedRecipes([]);
    setApiSource(null);

    try {
      // First try Spoonacular
      console.log("Attempting to generate recipes with Spoonacular...");
      const spoonacularResult = await findRecipesByIngredients(ingredientNames, userId);
      
      let recipes = spoonacularResult.recipes;
      let source = spoonacularResult.source;

      // If Spoonacular doesn't return enough recipes, use Gemini as fallback
      if (shouldUseGeminiFallback(recipes)) {
        console.log("Using Gemini as fallback for recipe generation...");
        try {
          const geminiResult = await generateRecipeWithGemini(ingredientNames, userId);
          
          // Combine results if we have some from Spoonacular
          if (recipes.length > 0) {
            recipes = [...recipes, ...geminiResult.recipes];
            source = "api"; // Primary source
          } else {
            recipes = geminiResult.recipes;
            source = geminiResult.source === "cache" ? "cache" : "api";
          }
        } catch (geminiError) {
          console.error("Gemini fallback failed:", geminiError);
          // Continue with just Spoonacular results
        }
      }

      setGeneratedRecipes(recipes as GlobalRecipe[]);
      setApiSource(source as any);
      
      // Guardar recetas en localStorage
      if (recipes.length > 0) {
        RecipeStore.saveGeneratedRecipes(userId, recipes as GlobalRecipe[]);
      }
      
      if (recipes.length === 0) {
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
    try {
      await addToUserRecipes({
        userId,
        recipeId: recipe._id as any,
        status,
      });
      
      alert(`Recipe added to your ${status === 'to_cook' ? 'cooking list' : 'favorites'}!`);
    } catch (error) {
      console.error("Error adding recipe to collection:", error);
      alert("Error adding recipe. Please try again.");
    }
  };
  
  // Limpiar recetas guardadas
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
      api: { label: "🌐 API Generated", variant: "secondary" as const },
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
                Generating Recipes...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Recipes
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
                {t('recipeResults')} ({generatedRecipes.length})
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
              {t('recipeResults')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generatedRecipes.map((recipe) => (
                <div
                  key={recipe._id}
                  className="border rounded-lg p-4 hover:shadow-lg transition-shadow bg-white"
                >
                                      {/* Recipe Image */}
                    <div className="aspect-video bg-gray-100 rounded-lg mb-4 overflow-hidden">
                      <img
                        src={recipe.image || "/placeholder-recipe.svg"}
                        alt={recipe.title || "Recipe"}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Recipe Info */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-lg line-clamp-2">{recipe.title || "Delicious Recipe"}</h3>
                      
                      {/* Metadata */}
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {recipe.readyInMinutes || 30} min
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {recipe.servings || 3} servings
                        </div>
                        {recipe.healthScore && (
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4" />
                            {recipe.healthScore}
                          </div>
                        )}
                      </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {recipe.cuisines && recipe.cuisines.length > 0 ? (
                        recipe.cuisines.slice(0, 2).map((cuisine) => (
                          <Badge key={cuisine} variant="secondary" className="text-xs">
                            {cuisine}
                          </Badge>
                        ))
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          General
                        </Badge>
                      )}
                      {recipe.diets && recipe.diets.length > 0 && (
                        recipe.diets.slice(0, 1).map((diet) => (
                          <Badge key={diet} variant="outline" className="text-xs">
                            {diet}
                          </Badge>
                        ))
                      )}
                    </div>

                    {/* Summary */}
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {recipe.summary ? recipe.summary.replace(/<[^>]*>/g, '') : 'Delicious recipe made with your ingredients'} {/* Remove HTML tags */}
                    </p>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        onClick={() => handleAddToCollection(recipe, 'to_cook')}
                        className="flex-1 bg-blue-500 hover:bg-blue-600"
                      >
                        <BookOpen className="w-4 h-4 mr-1" />
                        Cook Later
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAddToCollection(recipe, 'favorite')}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Heart className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 