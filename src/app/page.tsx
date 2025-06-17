"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PantrySearch } from "@/components/features/pantry-search";
import { RecipeGenerator } from "@/components/features/recipe-generator";
import { RecipeList } from "@/components/features/recipe-list";
import { ChefHat, ShoppingCart, Sparkles, BookOpen, Globe } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"pantry" | "recipes" | "collection">("pantry");
  const [isMounted, setIsMounted] = useState(false);
  const { t, currentLanguage, setLanguage } = useTranslation();
  
  // Temporary userId for testing (will be replaced with authentication later)
  const userId = "test-user-1";
  
  // Fix hydration mismatch for language selector
  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-between items-center mb-4">
            <div></div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900">
              🍳 Recetify
            </h1>
            <div className="flex items-center gap-2">
              {isMounted && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLanguage(currentLanguage === 'es' ? 'en' : 'es')}
                  className="text-xs"
                >
                  <Globe className="w-3 h-3 mr-1" />
                  {currentLanguage === 'es' ? 'ES' : 'EN'}
                </Button>
              )}
            </div>
          </div>
          <p className="text-lg sm:text-xl text-gray-600 mb-8">
            Your intelligent recipe manager and culinary companion
          </p>
          
          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="bg-white rounded-lg p-1 shadow-sm border">
              <Button
                variant={activeTab === "pantry" ? "default" : "ghost"}
                onClick={() => setActiveTab("pantry")}
                className={`px-6 py-2 ${
                  activeTab === "pantry" 
                    ? "bg-orange-500 hover:bg-orange-600 text-white" 
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                {t('virtualPantry')}
              </Button>
              <Button
                variant={activeTab === "recipes" ? "default" : "ghost"}
                onClick={() => setActiveTab("recipes")}
                className={`px-6 py-2 ml-1 ${
                  activeTab === "recipes" 
                    ? "bg-orange-500 hover:bg-orange-600 text-white" 
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <ChefHat className="w-4 h-4 mr-2" />
                {t('recipeGenerator')}
              </Button>
              <Button
                variant={activeTab === "collection" ? "default" : "ghost"}
                onClick={() => setActiveTab("collection")}
                className={`px-6 py-2 ml-1 ${
                  activeTab === "collection" 
                    ? "bg-orange-500 hover:bg-orange-600 text-white" 
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <BookOpen className="w-4 h-4 mr-2" />
                {t('myCollection')}
              </Button>
            </div>
          </div>
        </div>

        {/* Content based on active tab */}
        <div className="transition-all duration-300">
          {activeTab === "pantry" && (
            <PantrySearch userId={userId} />
          )}
          
          {activeTab === "recipes" && (
            <RecipeGenerator userId={userId} />
          )}
          
          {activeTab === "collection" && (
            <RecipeList userId={userId} />
          )}
        </div>

        {/* Features Info (shown on pantry tab) */}
        {activeTab === "pantry" && (
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-700">
                  <ShoppingCart className="w-5 h-5" />
                  Smart Pantry
                </CardTitle>
                <CardDescription>
                  Add ingredients with intelligent search and categorization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Our system uses Spoonacular API to provide accurate ingredient data
                  with images, categories, and nutritional information.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/70 backdrop-blur-sm border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <ChefHat className="w-5 h-5" />
                  Recipe Generation
                </CardTitle>
                <CardDescription>
                  Generate recipes based on your available ingredients
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Combines Spoonacular database with AI-powered Gemini to create
                  personalized recipes just for you.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/70 backdrop-blur-sm border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <Sparkles className="w-5 h-5" />
                  Smart Caching
                </CardTitle>
                <CardDescription>
                  Lightning-fast responses with intelligent API optimization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Our caching system saves API calls and provides instant results
                  for previously searched ingredients and recipes.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tech Stack Info */}
        <Card className="mt-8 bg-white/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Built with Modern Technologies</CardTitle>
            <CardDescription>
              Powered by the latest web development tools and AI APIs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold">Next.js 15</div>
                <div className="text-gray-600">React Framework</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">Convex</div>
                <div className="text-gray-600">Real-time Database</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">Spoonacular</div>
                <div className="text-gray-600">Recipe API</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">Gemini AI</div>
                <div className="text-gray-600">Recipe Generation</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">Shadcn/ui</div>
                <div className="text-gray-600">UI Components</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Start Guide */}
        {activeTab === "pantry" && (
          <Card className="mt-6 bg-gradient-to-r from-orange-100 to-red-100 border-orange-200">
            <CardHeader>
              <CardTitle className="text-orange-800">🚀 Quick Start Guide</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="text-center">
                  <div className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2 font-bold">1</div>
                  <div className="font-medium">Add Ingredients</div>
                  <div className="text-gray-700">Search and add ingredients to your virtual pantry</div>
                </div>
                <div className="text-center">
                  <div className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2 font-bold">2</div>
                  <div className="font-medium">Generate Recipes</div>
                  <div className="text-gray-700">Switch to Recipe Generator and create meals</div>
                </div>
                <div className="text-center">
                  <div className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2 font-bold">3</div>
                  <div className="font-medium">Save & Cook</div>
                  <div className="text-gray-700">Add recipes to your cooking list or favorites</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
