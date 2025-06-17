"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Star, ChefHat, X } from "lucide-react";
import { GlobalRecipe } from "@/types";


interface RecipeDetailDialogProps {
  recipe: GlobalRecipe | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCollection: (recipe: GlobalRecipe, status: 'to_cook' | 'favorite') => void;
}

export function RecipeDetailDialog({ 
  recipe, 
  isOpen, 
  onClose, 
  onAddToCollection 
}: RecipeDetailDialogProps) {


  if (!recipe) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl font-bold mb-2">
                {recipe.title}
              </DialogTitle>
              <DialogDescription className="text-base">
                {recipe.summary ? recipe.summary.replace(/<[^>]*>/g, '') : 'Delicious recipe made with your ingredients'}
              </DialogDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="ml-4"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Recipe Image */}
          <div className="w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={recipe.image || "/placeholder-recipe.svg"}
              alt={recipe.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Recipe Metadata */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-blue-900">Cook Time</p>
                <p className="text-lg font-bold text-blue-700">{recipe.readyInMinutes || 30} min</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
              <Users className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-900">Servings</p>
                <p className="text-lg font-bold text-green-700">{recipe.servings || 3}</p>
              </div>
            </div>
            
            {recipe.healthScore && (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg">
                <Star className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="text-sm font-medium text-yellow-900">Health Score</p>
                  <p className="text-lg font-bold text-yellow-700">{recipe.healthScore}/100</p>
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg">
              <ChefHat className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-purple-900">Difficulty</p>
                <p className="text-lg font-bold text-purple-700">
                  {recipe.readyInMinutes && recipe.readyInMinutes <= 30 ? 'Easy' : 
                   recipe.readyInMinutes && recipe.readyInMinutes <= 60 ? 'Medium' : 'Hard'}
                </p>
              </div>
            </div>
          </div>

          {/* Nutrition Information */}
          {recipe.nutrition && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-3">Nutritional Information (per serving)</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600">{Math.round(recipe.nutrition.calories / recipe.servings)}</p>
                  <p className="text-sm text-gray-600">Calories</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{Math.round(recipe.nutrition.protein / recipe.servings)}g</p>
                  <p className="text-sm text-gray-600">Protein</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{Math.round(recipe.nutrition.carbs / recipe.servings)}g</p>
                  <p className="text-sm text-gray-600">Carbs</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{Math.round(recipe.nutrition.fat / recipe.servings)}g</p>
                  <p className="text-sm text-gray-600">Fat</p>
                </div>
                {recipe.nutrition.fiber && (
                  <div className="text-center">
                    <p className="text-2xl font-bold text-yellow-600">{Math.round(recipe.nutrition.fiber / recipe.servings)}g</p>
                    <p className="text-sm text-gray-600">Fiber</p>
                  </div>
                )}
                {recipe.nutrition.sugar && (
                  <div className="text-center">
                    <p className="text-2xl font-bold text-pink-600">{Math.round(recipe.nutrition.sugar / recipe.servings)}g</p>
                    <p className="text-sm text-gray-600">Sugar</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tags */}
          <div className="space-y-3">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Cuisine & Type</h4>
              <div className="flex flex-wrap gap-2">
                {recipe.cuisines && recipe.cuisines.length > 0 ? (
                  recipe.cuisines.map((cuisine) => (
                    <Badge key={cuisine} variant="secondary">
                      {cuisine}
                    </Badge>
                  ))
                ) : (
                  <Badge variant="secondary">International</Badge>
                )}
                {recipe.dishTypes && recipe.dishTypes.length > 0 && (
                  recipe.dishTypes.map((type) => (
                    <Badge key={type} variant="outline">
                      {type}
                    </Badge>
                  ))
                )}
              </div>
            </div>

            {recipe.diets && recipe.diets.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Dietary</h4>
                <div className="flex flex-wrap gap-2">
                  {recipe.diets.map((diet) => (
                    <Badge key={diet} variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      {diet}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ingredients */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Ingredients</h3>
            <div className="space-y-2">
              {recipe.extendedIngredients && recipe.extendedIngredients.length > 0 ? (
                recipe.extendedIngredients.map((ingredient, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="font-medium">{ingredient.name}</span>
                    <span className="text-gray-600">{ingredient.amount} {ingredient.unit}</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No detailed ingredients available</p>
              )}
            </div>
          </div>

          {/* Instructions */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Instructions</h3>
            <div className="space-y-3">
              {recipe.instructions && recipe.instructions.length > 0 ? (
                recipe.instructions.map((instruction, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <p className="flex-1 pt-1">{instruction}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No detailed instructions available</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={() => onAddToCollection(recipe, 'to_cook')}
              className="flex-1 bg-blue-500 hover:bg-blue-600"
            >
              Add to Cooking List
            </Button>
            <Button
              onClick={() => onAddToCollection(recipe, 'favorite')}
              variant="outline"
              className="flex-1 text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              Add to Favorites
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 