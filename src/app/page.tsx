"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { PantrySearch } from "@/components/features/pantry-search";
import { RecipeGenerator } from "@/components/features/recipe-generator";
import { RecipeList } from "@/components/features/recipe-list";
import { ChefHat, ShoppingCart, BookOpen, Globe } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { useUser, SignInButton, UserButton } from "@clerk/nextjs";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"pantry" | "recipes" | "collection">("pantry");
  const [isMounted, setIsMounted] = useState(false);
  const { t, currentLanguage, setLanguage } = useTranslation();
  const { user, isLoaded } = useUser();
  
  // Get userId from Clerk auth
  const userId = user?.id || null;
  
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
              {isLoaded && (
                <div className="ml-2">
                  {user ? (
                    <UserButton afterSignOutUrl="/" />
                  ) : (
                    <SignInButton mode="modal">
                      <Button variant="outline" size="sm" className="text-xs">
                        Sign In
                      </Button>
                    </SignInButton>
                  )}
                </div>
              )}
            </div>
          </div>
          <p className="text-lg sm:text-xl text-gray-600 mb-8">
            {isMounted ? t('appDescription') : 'Your intelligent recipe manager and culinary companion'}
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
                onClick={() => {
                  if (!user) {
                    // Show sign in prompt or redirect
                    return;
                  }
                  setActiveTab("collection");
                }}
                className={`px-6 py-2 ml-1 ${
                  activeTab === "collection" 
                    ? "bg-orange-500 hover:bg-orange-600 text-white" 
                    : "text-gray-600 hover:text-gray-900"
                } ${!user ? "opacity-50 cursor-not-allowed" : ""}`}
                disabled={!user}
              >
                <BookOpen className="w-4 h-4 mr-2" />
                {t('myCollection')}
              </Button>
            </div>
          </div>
          {!user && activeTab === "collection" && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-700">
                Please sign in to view your recipe collection.
              </p>
            </div>
          )}
        </div>

        {/* Content based on active tab */}
        <div className="transition-all duration-300">
          {activeTab === "pantry" && (
            <PantrySearch userId={userId} />
          )}
          
          {activeTab === "recipes" && (
            <RecipeGenerator userId={userId} />
          )}
          
          {activeTab === "collection" && user && (
            <RecipeList userId={userId} />
          )}
        </div>
      </div>
    </div>
  );
}
