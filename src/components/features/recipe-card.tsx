"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { useTranslation } from "@/lib/i18n";
import { GlobalRecipe } from "@/types";
import { Clock, Users, Utensils, Check, X } from "lucide-react";

interface RecipeCardProps {
  recipe: GlobalRecipe;
  onView?: (recipeId: string) => void;
  onMarkCooked?: (recipeId: string, rating?: number) => void;
}

export function RecipeCard({ recipe, onView, onMarkCooked }: RecipeCardProps) {
  const { t, translateIngredient } = useTranslation();
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  
  // Default to 3 servings if not specified
  const servings = recipe.servings || 3;
  const totalTime = recipe.readyInMinutes || 30;
  
  const getDifficultyColor = (healthScore?: number) => {
    if (!healthScore) return 'text-gray-600 bg-gray-100';
    
    if (healthScore >= 80) {
      return 'text-green-600 bg-green-100';
    } else if (healthScore >= 60) {
      return 'text-yellow-600 bg-yellow-100';
    } else {
      return 'text-red-600 bg-red-100';
    }
  };
  
  const getDifficultyLabel = (healthScore?: number) => {
    if (!healthScore) return 'medium';
    
    if (healthScore >= 80) {
      return 'easy';
    } else if (healthScore >= 60) {
      return 'medium';
    } else {
      return 'hard';
    }
  };
  
  const handleCardClick = () => {
    setIsDetailOpen(true);
    onView?.(recipe._id);
  };
  
  const handleMarkAsCooked = () => {
    setIsRatingOpen(true);
  };
  
  const handleRatingSubmit = () => {
    onMarkCooked?.(recipe._id, selectedRating);
    setIsRatingOpen(false);
    setSelectedRating(0);
  };
  
  // Extract nutrition info (if available)
  const nutrition = recipe.nutrition;
  const hasNutrition = nutrition && Object.keys(nutrition).length > 0;

  return (
    <>
      <Card 
        className="hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        onClick={handleCardClick}
      >
        <CardHeader>
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-semibold line-clamp-2">
              {recipe.title || "Delicious Recipe"}
            </CardTitle>
            <Badge className={getDifficultyColor(recipe.healthScore)}>
              {getDifficultyLabel(recipe.healthScore)}
            </Badge>
          </div>
          <CardDescription className="line-clamp-2">
            {recipe.summary ? recipe.summary.replace(/<[^>]*>/g, '').slice(0, 100) + '...' : 'Delicious recipe made with your ingredients'}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {/* Recipe Info */}
          <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{totalTime} {t('minutes')}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{servings} {t('servings')}</span>
            </div>
          </div>
          
          {/* Nutrition Macros */}
          {hasNutrition && (
            <div className="grid grid-cols-3 gap-2 mb-4 p-2 bg-gray-50 rounded-lg">
              <div className="text-center">
                <div className="text-xs text-gray-500">{t('calories')}</div>
                <div className="font-semibold text-sm">{Math.round((nutrition.calories || 0) / servings)}</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-500">{t('protein')}</div>
                <div className="font-semibold text-sm">{Math.round((nutrition.protein || 0) / servings)}g</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-500">{t('carbs')}</div>
                <div className="font-semibold text-sm">{Math.round((nutrition.carbs || 0) / servings)}g</div>
              </div>
            </div>
          )}
          
          {/* Cuisines/Diets */}
          <div className="flex flex-wrap gap-1 mb-4">
            {recipe.cuisines && recipe.cuisines.length > 0 && recipe.cuisines.slice(0, 2).map((cuisine) => (
              <Badge key={cuisine} variant="secondary" className="text-xs">
                {cuisine}
              </Badge>
            ))}
            {recipe.diets && recipe.diets.length > 0 && recipe.diets.slice(0, 2).map((diet) => (
              <Badge key={diet} variant="outline" className="text-xs">
                {diet}
              </Badge>
            ))}
          </div>
          
          {/* Action Button */}
          <Button 
            onClick={(e) => {
              e.stopPropagation();
              handleMarkAsCooked();
            }}
            className="w-full bg-orange-500 hover:bg-orange-600"
            size="sm"
          >
            <Utensils className="w-4 h-4 mr-2" />
            {t('markAsCooked')}
          </Button>
        </CardContent>
      </Card>

      {/* Recipe Details Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{recipe.title || "Recipe Details"}</DialogTitle>
            <DialogDescription>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {totalTime} {t('minutes')}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {servings} {t('servings')}
                </span>
              </div>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Summary */}
            {recipe.summary && (
              <div>
                <p className="text-sm text-gray-700">
                  {recipe.summary.replace(/<[^>]*>/g, '')}
                </p>
              </div>
            )}
            
            {/* Ingredients */}
            {recipe.extendedIngredients && recipe.extendedIngredients.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">{t('recipeIngredients')}</h3>
                <ul className="space-y-1">
                  {recipe.extendedIngredients.map((ingredient, index) => (
                    <li key={index} className="text-sm flex items-center gap-2">
                      <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                      <span>
                        {ingredient.amount} {ingredient.unit} {translateIngredient(ingredient.name)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Instructions */}
            {recipe.instructions && recipe.instructions.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">{t('instructions')}</h3>
                <ol className="space-y-2">
                  {recipe.instructions.map((instruction, index) => (
                    <li key={index} className="text-sm text-gray-700 flex gap-2">
                      <span className="font-semibold text-orange-500 min-w-[20px]">{index + 1}.</span>
                      <span>{instruction.replace(/<[^>]*>/g, '')}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            
            {/* Nutrition */}
            {hasNutrition && (
              <div>
                <h3 className="font-semibold mb-2">{t('nutrition')} ({t('servings')}: {servings})</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-sm text-gray-500">{t('calories')}</div>
                    <div className="font-semibold">{Math.round(nutrition.calories / servings) || 0}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-500">{t('protein')}</div>
                    <div className="font-semibold">{Math.round(nutrition.protein / servings) || 0}g</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-500">{t('carbs')}</div>
                    <div className="font-semibold">{Math.round(nutrition.carbs / servings) || 0}g</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-500">{t('fat')}</div>
                    <div className="font-semibold">{Math.round(nutrition.fat / servings) || 0}g</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Rating Modal */}
      <Dialog open={isRatingOpen} onOpenChange={setIsRatingOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('rateRecipe')}</DialogTitle>
                         <DialogDescription>
               {t('markAsCooked')} &ldquo;{recipe.title}&rdquo;
             </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setSelectedRating(rating)}
                  className={`p-2 rounded-full transition-colors ${
                    selectedRating >= rating
                      ? 'text-orange-500 bg-orange-100'
                      : 'text-gray-300 hover:text-orange-300'
                  }`}
                >
                  <Utensils className="w-6 h-6" />
                </button>
              ))}
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setIsRatingOpen(false)}
              >
                <X className="w-4 h-4 mr-2" />
                {t('cancel')}
              </Button>
              <Button 
                onClick={handleRatingSubmit}
                disabled={selectedRating === 0}
                className="bg-orange-500 hover:bg-orange-600"
              >
                <Check className="w-4 h-4 mr-2" />
                {t('markAsCooked')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
} 