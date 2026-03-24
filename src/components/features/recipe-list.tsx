"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";
import { 
  BookOpen, 
  Clock, 
  Heart, 
  CheckCircle, 
  Search,
  Filter
} from "lucide-react";
import { UserRecipe } from "@/types";
import { RecipeCard } from "./recipe-card";
import { useTranslation } from "@/lib/i18n";

interface RecipeListProps {
  userId: string | null;
}

export function RecipeList({ userId }: RecipeListProps) {
  const { t } = useTranslation();
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'to_cook' | 'cooked' | 'favorite'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Convex queries and mutations - skip if no userId
  const allUserRecipes = useQuery(api.recipes.getAllUserRecipes, userId ? { userId } : "skip");
  const updateRecipeStatus = useMutation(api.recipes.updateRecipeStatus);
  const removeFromCollection = useMutation(api.recipes.removeFromUserRecipes);

  // Filter recipes based on status and search
  const filteredRecipes = allUserRecipes?.filter(userRecipe => {
    const matchesStatus = selectedStatus === 'all' || userRecipe.status === selectedStatus;
    const matchesSearch = !searchQuery || 
      userRecipe.recipe?.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesSearch;
  }) || [];

  // Get recipe counts by status
  const getStatusCounts = () => {
    if (!allUserRecipes) return { all: 0, to_cook: 0, cooked: 0, favorite: 0 };
    
    return allUserRecipes.reduce((counts, recipe) => {
      counts.all++;
      counts[recipe.status as keyof typeof counts]++;
      return counts;
    }, { all: 0, to_cook: 0, cooked: 0, favorite: 0 });
  };

  const statusCounts = getStatusCounts();

  // Handle status update
  const handleStatusUpdate = async (userRecipe: UserRecipe, newStatus: 'to_cook' | 'cooked' | 'favorite') => {
    if (!userId) return;
    try {
      await updateRecipeStatus({
        userId,
        userRecipeId: userRecipe._id as any,
        status: newStatus,
      });
    } catch (error) {
      console.error("Error updating recipe status:", error);
      alert("Error updating recipe. Please try again.");
    }
  };

  // Handle recipe removal
  const handleRemoveRecipe = async (userRecipe: UserRecipe) => {
    if (!userId) return;
    if (!confirm("Are you sure you want to remove this recipe from your collection?")) {
      return;
    }

    try {
      await removeFromCollection({
        userId,
        userRecipeId: userRecipe._id as any,
      });
    } catch (error) {
      console.error("Error removing recipe:", error);
      alert("Error removing recipe. Please try again.");
    }
  };

  // Handle rating update
  const handleRatingUpdate = async (userRecipe: UserRecipe, rating: number) => {
    if (!userId) return;
    try {
      await updateRecipeStatus({
        userId,
        userRecipeId: userRecipe._id as any,
        status: userRecipe.status as any,
        rating,
      });
    } catch (error) {
      console.error("Error updating rating:", error);
      alert("Error updating rating. Please try again.");
    }
  };

  // Status button configuration
  const statusButtons = [
    { key: 'all', label: 'All Recipes', icon: BookOpen, count: statusCounts.all },
    { key: 'to_cook', label: 'To Cook', icon: Clock, count: statusCounts.to_cook },
    { key: 'cooked', label: 'Cooked', icon: CheckCircle, count: statusCounts.cooked },
    { key: 'favorite', label: 'Favorites', icon: Heart, count: statusCounts.favorite },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          📚 My Recipe Collection
        </h2>
        <p className="text-gray-600">
          Manage your saved recipes and track your cooking progress
        </p>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Status Filters */}
          <div className="flex flex-wrap gap-2 mb-4">
            {statusButtons.map((status) => {
              const Icon = status.icon;
              const isActive = selectedStatus === status.key;
              
              return (
                <Button
                  key={status.key}
                  variant={isActive ? "default" : "outline"}
                  onClick={() => setSelectedStatus(status.key)}
                  className={`${
                    isActive 
                      ? "bg-orange-500 hover:bg-orange-600" 
                      : "hover:bg-orange-50"
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {status.label} ({status.count})
                </Button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search recipes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Recipe List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            {selectedStatus === 'all' ? 'All Recipes' : statusButtons.find(s => s.key === selectedStatus)?.label} ({filteredRecipes.length})
          </CardTitle>
          <CardDescription>
            {filteredRecipes.length === 0 
              ? "No recipes found" 
              : `Showing ${filteredRecipes.length} recipe${filteredRecipes.length !== 1 ? 's' : ''}`
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRecipes.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600 mb-2">
                {selectedStatus === 'all' ? 'No recipes saved yet' : `No ${selectedStatus.replace('_', ' ')} recipes`}
              </h3>
              <p className="text-gray-500">
                {selectedStatus === 'all' 
                  ? 'Start by generating some recipes from your pantry ingredients!'
                  : 'Try generating some recipes and adding them to this list.'
                }
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRecipes.map((userRecipe) => (
                userRecipe.recipe && (
                  <RecipeCard
                    key={userRecipe._id}
                    recipe={userRecipe.recipe as any}
                    onView={(recipeId) => console.log('View recipe:', recipeId)}
                    onMarkCooked={(recipeId, rating) => {
                      handleRatingUpdate(userRecipe as any, rating || 0);
                      handleStatusUpdate(userRecipe as any, 'cooked');
                    }}
                  />
                )
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 