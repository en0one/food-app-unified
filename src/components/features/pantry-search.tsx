"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, X, ShoppingCart, Languages, Loader2 } from "lucide-react";
import { smartIngredientSearch, processIngredientList } from "@/lib/ingredient-translator";
import { useTranslation, translateCategory } from "@/lib/i18n";
import { Id } from "../../../convex/_generated/dataModel";

interface PantrySearchProps {
  userId: string;
}

export function PantrySearch({ userId }: PantrySearchProps) {
  const [inputValue, setInputValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  
  const { t, translateIngredient } = useTranslation();
  
  // Fix hydration by ensuring client-side only rendering
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Convex queries, mutations and actions
  const userPantry = useQuery(api.ingredients.getUserPantry, { userId });
  const addToPantry = useMutation(api.ingredients.addToUserPantry);
  const removeFromPantry = useMutation(api.ingredients.removeFromUserPantry);
  const searchSpoonacularIngredients = useAction(api.actions.searchSpoonacularIngredients);
  const generateIngredientWithGemini = useAction(api.actions.generateIngredientWithGemini);
  const cacheIngredient = useMutation(api.ingredients.cacheIngredientFromApi);

  // Process ingredients intelligently
  const handleAddIngredients = async () => {
    if (!inputValue.trim()) return;

    setIsProcessing(true);
    setFeedbackMessage("");

    try {
      const input = inputValue.trim();
      
      // Check if multiple ingredients (contains comma)
      const isMultiple = input.includes(',');
      const ingredientNames = isMultiple ? processIngredientList(input) : [input];
      
      let successCount = 0;
      const totalCount = ingredientNames.length;

      setFeedbackMessage(`Processing ${totalCount} ingredient${totalCount > 1 ? 's' : ''}...`);

      for (const ingredientName of ingredientNames) {
        try {
          // Smart translation
          const searchData = smartIngredientSearch(ingredientName);
          const searchTerm = searchData.translatedQuery;
          
          if (searchData.isTranslated) {
            console.log(`Translated "${ingredientName}" → "${searchTerm}"`);
          }

          // Search in Spoonacular API
          const apiResults = await searchSpoonacularIngredients({
            query: searchTerm,
            userId,
          });

          if (apiResults && apiResults.length > 0) {
            const ingredient = apiResults[0]; // Take first result
            
            // Cache ingredient
            const ingredientId = await cacheIngredient({
              spoonacularId: ingredient.id,
              name: ingredient.name,
              originalName: ingredient.originalName || ingredient.name,
              image: `https://spoonacular.com/cdn/ingredients_100x100/${ingredient.image}`,
              category: ingredient.category || ingredient.aisle || "Other",
              possibleUnits: ingredient.possibleUnits || ["piece"],
              nutrition: ingredient.nutrition ? {
                calories: ingredient.nutrition.calories || 0,
                protein: ingredient.nutrition.protein || 0,
                fat: ingredient.nutrition.fat || 0,
                carbs: ingredient.nutrition.carbs || 0,
              } : undefined,
            });

            // Add to pantry
            await addToPantry({
              userId,
              ingredientId: ingredientId as Id<"globalIngredients">,
            });
            
            successCount++;
          } else {
            // Fallback to Gemini when Spoonacular doesn't find the ingredient
            console.log(`Spoonacular didn't find "${ingredientName}", trying Gemini fallback...`);
            
            try {
              const geminiIngredient = await generateIngredientWithGemini({
                ingredientName: ingredientName,
                userId,
              });
              
              // Cache the Gemini-generated ingredient
              const ingredientId = await cacheIngredient({
                spoonacularId: geminiIngredient.id,
                name: geminiIngredient.name,
                originalName: geminiIngredient.originalName || ingredientName,
                image: "/placeholder-recipe.svg", // Use placeholder for Gemini ingredients
                category: geminiIngredient.category || geminiIngredient.aisle || "Other",
                possibleUnits: geminiIngredient.possibleUnits || ["piece"],
                nutrition: geminiIngredient.nutrition ? {
                  calories: geminiIngredient.nutrition.calories || 0,
                  protein: geminiIngredient.nutrition.protein || 0,
                  fat: geminiIngredient.nutrition.fat || 0,
                  carbs: geminiIngredient.nutrition.carbs || 0,
                } : undefined,
              });

              // Add to pantry
              await addToPantry({
                userId,
                ingredientId: ingredientId as Id<"globalIngredients">,
              });
              
              successCount++;
              console.log(`✅ Successfully added "${ingredientName}" via Gemini fallback`);
            } catch (geminiError) {
              console.error(`Failed to generate ingredient "${ingredientName}" with Gemini:`, geminiError);
            }
          }
        } catch (error) {
          console.error(`Error processing ${ingredientName}:`, error);
        }
      }

      // Clear input and show success message
      setInputValue("");
      
              if (successCount === totalCount) {
          setFeedbackMessage(`✅ ${t('successAdded')} ${successCount} ${totalCount > 1 ? t('ingredients') : t('ingredient')}!`);
        } else if (successCount > 0) {
          setFeedbackMessage(`⚠️ ${t('partiallyAdded')} ${successCount} ${t('of')} ${totalCount} ${t('ingredients')}. ${t('someNotFound')}.`);
        } else {
          setFeedbackMessage(`❌ ${t('noIngredientsFound')}`);
        }

      // Clear feedback message after 3 seconds
      setTimeout(() => setFeedbackMessage(""), 3000);

          } catch (error) {
        console.error("Error adding ingredients:", error);
        setFeedbackMessage(`❌ ${t('errorAddingIngredients')}`);
        setTimeout(() => setFeedbackMessage(""), 3000);
      } finally {
        setIsProcessing(false);
      }
    };

    // Remove ingredient from pantry
    const handleRemoveFromPantry = async (pantryItemId: string) => {
      try {
        await removeFromPantry({
          userId,
          pantryItemId: pantryItemId as Id<"userPantry">,
        });
      } catch (error) {
        console.error("Error removing from pantry:", error);
      }
    };
    
    // Prevent hydration mismatch by not rendering until mounted
    if (!isMounted) {
      return <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🥬 Virtual Pantry
          </h1>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>;
    }

    return (
    <div className="space-y-6">
              {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🥬 {t('virtualPantry')}
          </h1>
          <p className="text-gray-600">
            {t('addIngredientsToStart')}
          </p>
        </div>

        {/* Smart Add Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              {t('addIngredients')}
            </CardTitle>
            <CardDescription>
              {t('multipleIngredientsTip')}
            </CardDescription>
          </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Smart Input */}
            <div className="flex gap-2">
              <div className="flex-1 relative">
                                  <Input
                    type="text"
                    placeholder={t('ingredientsPlaceholder')}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && inputValue.trim() && !isProcessing) {
                        handleAddIngredients();
                      }
                    }}
                    disabled={isProcessing}
                  />
                  {inputValue.includes(',') && (
                    <Badge 
                      variant="secondary" 
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs"
                    >
                      Multiple
                    </Badge>
                  )}
                </div>
                <Button
                  onClick={handleAddIngredients}
                  disabled={isProcessing || !inputValue.trim()}
                  className="bg-orange-500 hover:bg-orange-600"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('adding')}
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      {t('add')}
                    </>
                  )}
                </Button>
              </div>

              {/* Language Support Info */}
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Languages className="w-3 h-3" />
                <span>{t('languageSupportTip')}</span>
              </div>

            {/* Feedback Message */}
            {feedbackMessage && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">{feedbackMessage}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* User's Pantry */}
      <Card>
                  <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              {t('myPantry')} ({userPantry?.length || 0} {t('ingredients')})
            </CardTitle>
            <CardDescription>
              {t('virtualPantry')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!userPantry || userPantry.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">{t('pantryEmpty')}</p>
                <p className="text-sm text-gray-400">{t('addIngredientsToStart')}</p>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userPantry.map((pantryItem) => (
                <div
                  key={pantryItem._id}
                  className="flex items-center justify-between p-4 border rounded-lg bg-white hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={pantryItem.ingredient?.image || "/placeholder-recipe.svg"}
                      alt={pantryItem.ingredient?.name || "Ingredient"}
                      className="w-10 h-10 rounded-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder-recipe.svg";
                      }}
                    />
                    <div>
                      <p className="font-medium text-sm">{translateIngredient(pantryItem.ingredient?.name || '')}</p>
                      <p className="text-xs text-gray-500">{translateCategory(pantryItem.ingredient?.category || 'Other')}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRemoveFromPantry(pantryItem._id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 