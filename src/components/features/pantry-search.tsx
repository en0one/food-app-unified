"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, X, ShoppingCart, Languages, Loader2, Trash2 } from "lucide-react";
import { processIngredientList } from "@/lib/ingredient-translator";
import { useTranslation, translateCategory } from "@/lib/i18n";
import { Id } from "../../../convex/_generated/dataModel";

interface PantrySearchProps {
  userId: string | null;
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

  // Convex queries, mutations and actions - skip if no userId
  const userPantry = useQuery(api.ingredients.getUserPantry, userId ? { userId } : "skip");
  const addToPantry = useMutation(api.ingredients.addToUserPantry);
  const removeFromPantry = useMutation(api.ingredients.removeFromUserPantry);



  const smartSearch = useAction(api.actions.smartIngredientSearch);
  const cacheIngredient = useMutation(api.ingredients.cacheIngredientFromApi);
  const clearPantry = useMutation(api.ingredients.clearUserPantry);

  // Custom hook for searching local cache
  const [cacheSearchQuery, setCacheSearchQuery] = useState<string>("");
  const localCacheSearch = useQuery(
    api.ingredients.searchIngredient, 
    cacheSearchQuery ? { query: cacheSearchQuery, userId } : "skip"
  );

  // Fix hydration mismatch by not rendering until mounted
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Process ingredients intelligently with local cache optimization
  const handleAddIngredients = async () => {
    if (!inputValue.trim() || isProcessing || !userId) {
      if (!userId) {
        setFeedbackMessage("❌ Please sign in to add ingredients to your pantry");
        setTimeout(() => setFeedbackMessage(""), 3000);
      }
      return;
    }

    setIsProcessing(true);
    setFeedbackMessage("");

    try {
      const ingredientNames = processIngredientList(inputValue);
      const totalCount = ingredientNames.length;
      let successCount = 0;
      let cacheHits = 0;
      let apiCalls = 0;

      console.log(`🚀 Processing ${totalCount} ingredients with cache optimization...`);

      for (const ingredientName of ingredientNames) {
        try {
          console.log(`🔍 Processing ingredient: "${ingredientName}"`);
          
          // Step 1: Check if already in user's pantry (avoid duplicates)
          const isAlreadyInPantry = userPantry?.some(item => 
            item.ingredient?.name.toLowerCase().includes(ingredientName.toLowerCase()) ||
            item.ingredient?.originalName?.toLowerCase().includes(ingredientName.toLowerCase())
          );
          
          if (isAlreadyInPantry) {
            console.log(`⚠️ "${ingredientName}" already in your pantry - skipping duplicate`);
            successCount++;
            continue;
          }

          // Step 2: Search in global cache
          console.log(`📦 Searching global cache for: "${ingredientName}"`);
          setCacheSearchQuery(ingredientName);
          
          // Small delay to allow query to execute
          await new Promise(resolve => setTimeout(resolve, 100));
          
          if (localCacheSearch && !localCacheSearch.needsApiCall && localCacheSearch.ingredients.length > 0) {
            // Found in global cache - add directly to pantry
            const cachedIngredient = localCacheSearch.ingredients[0];
            console.log(`✅ Found "${ingredientName}" in global cache! No API calls needed.`);
            
            await addToPantry({
              userId,
              ingredientId: cachedIngredient._id,
            });
            
            successCount++;
            cacheHits++;
            continue; // Skip API calls entirely
          }

          // Step 3: Not in cache - use smart search with APIs
          console.log(`🌐 "${ingredientName}" not in cache - using smart search with APIs`);
          apiCalls++;
          
          const searchResult = await smartSearch({
            ingredientName: ingredientName,
            userId,
          });

          if (searchResult.source === 'spoonacular' && searchResult.results.length > 0) {
            // Found in Spoonacular - cache and add to pantry
            const ingredient = searchResult.results[0];
            console.log(`✅ Found "${ingredientName}" in Spoonacular as "${searchResult.searchTerm}"`);
            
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

            await addToPantry({
              userId,
              ingredientId: ingredientId as Id<"globalIngredients">,
            });
            
            successCount++;
          } else if (searchResult.source === 'gemini' && searchResult.results.length > 0) {
            // Generated with Gemini - cache and add to pantry
            const ingredient = searchResult.results[0];
            console.log(`🤖 Generated "${ingredientName}" with Gemini (${ingredient.isRegional ? `regional from ${ingredient.region}` : 'standard'})`);
            
            const ingredientId = await cacheIngredient({
              spoonacularId: ingredient.id,
              name: ingredient.name,
              originalName: ingredient.originalName,
              image: ingredient.image || "/placeholder-recipe.svg",
              category: ingredient.category || "Other",
              possibleUnits: ingredient.possibleUnits || ["piece"],
              nutrition: ingredient.nutrition ? {
                calories: ingredient.nutrition.calories || 0,
                protein: ingredient.nutrition.protein || 0,
                fat: ingredient.nutrition.fat || 0,
                carbs: ingredient.nutrition.carbs || 0,
              } : undefined,
            });

            await addToPantry({
              userId,
              ingredientId: ingredientId as Id<"globalIngredients">,
            });
            
            successCount++;
          }
        } catch (error) {
          console.error(`❌ Error processing "${ingredientName}":`, error);
        }
      }

      // Clear input and show success message with cache statistics
      setInputValue("");
      setCacheSearchQuery(""); // Clear cache search
      
      console.log(`📊 Cache performance: ${cacheHits} hits, ${apiCalls} API calls, ${((cacheHits / totalCount) * 100).toFixed(1)}% cache hit rate`);
      
      if (successCount === totalCount) {
        const cacheMsg = cacheHits > 0 ? ` (${cacheHits} from cache, ${apiCalls} new)` : '';
        setFeedbackMessage(`✅ ${t('successAdded')} ${successCount} ${totalCount > 1 ? t('ingredients') : t('ingredient')}${cacheMsg}!`);
      } else if (successCount > 0) {
        setFeedbackMessage(`⚠️ ${t('partiallyAdded')} ${successCount} ${t('of')} ${totalCount} ${t('ingredients')}. ${t('someNotFound')}.`);
      } else {
        setFeedbackMessage(`❌ ${t('noIngredientsFound')}`);
      }

      // Clear feedback message after 4 seconds (longer to read cache stats)
      setTimeout(() => setFeedbackMessage(""), 4000);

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
    if (!userId) return;
    try {
      await removeFromPantry({
        userId,
        pantryItemId: pantryItemId as Id<"userPantry">,
      });
    } catch (error) {
      console.error("Error removing from pantry:", error);
    }
  };

  // Clear all ingredients from pantry
  const handleClearAllPantry = async () => {
    if (!userPantry || userPantry.length === 0 || !userId) return;
    
    const confirmClear = confirm(
      `${t('confirmClearPantry')} ${userPantry.length} ${userPantry.length === 1 ? t('ingredient') : t('ingredients')}?`
    );
    
    if (!confirmClear) return;
    
    try {
      setIsProcessing(true);
      const result = await clearPantry({ userId });
      
      if (result.success) {
        setFeedbackMessage(`✅ ${t('clearedPantry')} ${result.deletedCount} ${result.deletedCount === 1 ? t('ingredient') : t('ingredients')}`);
        setTimeout(() => setFeedbackMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error clearing pantry:", error);
      setFeedbackMessage(`❌ ${t('errorClearingPantry')}`);
      setTimeout(() => setFeedbackMessage(""), 3000);
    } finally {
      setIsProcessing(false);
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
    <div className="flex items-center justify-between">
      <div>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5" />
          {t('myPantry')} ({userPantry?.length || 0} {t('ingredients')})
        </CardTitle>
        <CardDescription>
          {t('virtualPantry')}
        </CardDescription>
      </div>
      {userPantry && userPantry.length > 0 && (
        <Button
          size="sm"
          variant="outline"
          onClick={handleClearAllPantry}
          disabled={isProcessing}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 border-red-200"
        >
          {isProcessing ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4 mr-2" />
          )}
          {t('clearAll')}
        </Button>
      )}
    </div>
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