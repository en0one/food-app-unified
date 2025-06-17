"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import crypto from "crypto";

// Generate hash for ingredient combination (for Gemini caching)
export const generateIngredientsHash = action({
  args: { ingredients: v.array(v.string()) },
  handler: async (ctx, args) => {
    const sortedIngredients = args.ingredients.sort().join(",");
    return crypto.createHash("md5").update(sortedIngredients).digest("hex");
  },
});

// Smart ingredient search with local cache optimization
export const smartIngredientSearch = action({
  args: { 
    ingredientName: v.string(),
    userId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;
    const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY;
    
    if (!SPOONACULAR_API_KEY || !GEMINI_API_KEY) {
      throw new Error("API keys not configured in server environment");
    }

    console.log(`🔍 Smart search for ingredient: "${args.ingredientName}"`);

    try {
      // Step 0: Local cache check (NOTE: This should be done at component level for better performance)
      console.log(`📦 Local cache check should be implemented at component level for "${args.ingredientName}"`);
      console.log(`⚠️  Currently going to APIs - optimization needed for production use`);
      
      // TODO: Implement proper cache check by calling searchIngredient query from component level

      // Step 1: Check hardcoded translations first for common ingredients
      const hardcodedTranslations: Record<string, { englishName: string, alternativeNames: string[] }> = {
        "arroz": { englishName: "rice", alternativeNames: ["white rice", "brown rice"] },
        "tomate": { englishName: "tomato", alternativeNames: ["tomatoes", "fresh tomato"] },
        "cebolla": { englishName: "onion", alternativeNames: ["onions", "yellow onion"] },
        "pollo": { englishName: "chicken", alternativeNames: ["chicken meat", "poultry"] },
        "carne": { englishName: "beef", alternativeNames: ["meat", "beef meat"] },
        "pescado": { englishName: "fish", alternativeNames: ["white fish", "fresh fish"] },
        "leche": { englishName: "milk", alternativeNames: ["dairy milk", "cow milk"] },
        "huevos": { englishName: "eggs", alternativeNames: ["egg", "chicken eggs"] },
        "huevo": { englishName: "eggs", alternativeNames: ["egg", "chicken eggs"] },
        "pan": { englishName: "bread", alternativeNames: ["white bread", "loaf bread"] },
        "queso": { englishName: "cheese", alternativeNames: ["dairy cheese", "cow cheese"] },
        "ajo": { englishName: "garlic", alternativeNames: ["garlic clove", "fresh garlic"] },
        "aceite": { englishName: "oil", alternativeNames: ["cooking oil", "vegetable oil"] },
        "sal": { englishName: "salt", alternativeNames: ["table salt", "cooking salt"] },
        "azucar": { englishName: "sugar", alternativeNames: ["white sugar", "granulated sugar"] },
        "azúcar": { englishName: "sugar", alternativeNames: ["white sugar", "granulated sugar"] },
        "frijoles": { englishName: "beans", alternativeNames: ["dried beans", "legumes"] },
        "papa": { englishName: "potato", alternativeNames: ["potatoes", "white potato"] },
        "papas": { englishName: "potato", alternativeNames: ["potatoes", "white potato"] },
        "zanahoria": { englishName: "carrot", alternativeNames: ["carrots", "fresh carrot"] },
        "apio": { englishName: "celery", alternativeNames: ["celery stalk", "fresh celery"] },
        "cilantro": { englishName: "cilantro", alternativeNames: ["coriander", "fresh cilantro"] },
        "perejil": { englishName: "parsley", alternativeNames: ["fresh parsley", "parsley leaves"] }
      };

      const ingredientKey = args.ingredientName.toLowerCase().trim();
      const hardcodedTranslation = hardcodedTranslations[ingredientKey];

      if (hardcodedTranslation) {
        console.log(`✅ Using hardcoded translation: "${args.ingredientName}" → "${hardcodedTranslation.englishName}"`);
        
        const translation = {
          originalName: args.ingredientName,
          englishName: hardcodedTranslation.englishName,
          alternativeNames: hardcodedTranslation.alternativeNames,
          isRegional: false,
          region: null
        };

        // Skip to Spoonacular search with hardcoded translation
        const allSearchTerms = [
          translation.englishName,
          ...translation.alternativeNames
        ].filter(Boolean);

        console.log(`🌐 Using hardcoded translation - trying Spoonacular with terms: ${allSearchTerms.join(', ')}`);

        for (const searchTerm of allSearchTerms) {
          try {
            const spoonacularUrl = new URL("https://api.spoonacular.com/food/ingredients/search");
            spoonacularUrl.searchParams.append("query", searchTerm);
            spoonacularUrl.searchParams.append("number", "10");
            spoonacularUrl.searchParams.append("apiKey", SPOONACULAR_API_KEY);

            const spoonacularResponse = await fetch(spoonacularUrl.toString());
            
            if (spoonacularResponse.ok) {
              const spoonacularData = await spoonacularResponse.json();
              
              if (spoonacularData.results && spoonacularData.results.length > 0) {
                console.log(`✅ Found in Spoonacular with hardcoded term "${searchTerm}"`);
                return {
                  source: 'spoonacular',
                  translation: translation,
                  results: spoonacularData.results,
                  searchTerm: searchTerm
                };
              }
            }
          } catch (error) {
            console.log(`❌ Spoonacular search failed for hardcoded "${searchTerm}": ${error}`);
          }
        }
      }

      // Step 2: Get intelligent translation from Gemini (if not hardcoded)
      console.log(`🔤 Getting Gemini translation for: "${args.ingredientName}" (not in hardcoded list)`);
      
      const translationPrompt = `
Translate this ingredient name from Spanish to English with precision: "${args.ingredientName}"

IMPORTANT: Use the most basic, common English translation. Avoid processed or specialized versions.

Common translations:
- arroz = rice (NOT "puffed rice cereal" or "rice cereal")
- tomate = tomato (NOT "cherry tomato" or "roma tomato")
- cebolla = onion (NOT "yellow onion" or "sweet onion")
- pollo = chicken (NOT "chicken breast" or "chicken thigh")
- carne = beef (NOT "ground beef" or "beef steak")
- pescado = fish (NOT "white fish" or "salmon")
- leche = milk (NOT "whole milk" or "skim milk")
- huevos = eggs (NOT "chicken eggs" or "large eggs")
- pan = bread (NOT "white bread" or "whole wheat bread")
- queso = cheese (NOT "cheddar cheese" or "mozzarella")

Provide a JSON response with this structure:
{
  "originalName": "original ingredient name",
  "englishName": "most basic English translation",
  "alternativeNames": ["basic alternative 1", "basic alternative 2"],
  "isRegional": true/false,
  "region": "country/region if applicable"
}

CRITICAL: The englishName must be the most basic, generic term. Don't use brand names, preparation methods, or specific varieties unless the ingredient is inherently specialized.

Return only valid JSON, no additional text.
`;

      const translationResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: translationPrompt }] }]
        }),
      });

      if (!translationResponse.ok) {
        throw new Error(`Gemini translation error: ${translationResponse.status}`);
      }

      const translationData = await translationResponse.json();
      const translationText = translationData.candidates?.[0]?.content?.parts?.[0]?.text;
      const cleanTranslationText = translationText?.replace(/```json\n?/, '').replace(/```\n?$/, '').trim();
      
      let translation;
      try {
        translation = JSON.parse(cleanTranslationText || '{}');
      } catch {
        translation = {
          originalName: args.ingredientName,
          englishName: args.ingredientName,
          alternativeNames: [args.ingredientName],
          isRegional: false,
          region: null
        };
      }

      console.log(`🔤 Translation: "${args.ingredientName}" → "${translation.englishName}"`);

      // Step 2.5: Prepare search terms for API calls
      const allSearchTerms = [
        translation.englishName,
        ...(translation.alternativeNames || [])
      ].filter(Boolean);

      // Step 3: Try Spoonacular with multiple search terms (only if not in cache)
      console.log(`🌐 Not in cache - trying Spoonacular with terms: ${allSearchTerms.join(', ')}`);

      for (const searchTerm of allSearchTerms) {
        try {
          const spoonacularUrl = new URL("https://api.spoonacular.com/food/ingredients/search");
          spoonacularUrl.searchParams.append("query", searchTerm);
          spoonacularUrl.searchParams.append("number", "10");
          spoonacularUrl.searchParams.append("apiKey", SPOONACULAR_API_KEY);

          const spoonacularResponse = await fetch(spoonacularUrl.toString());
          
          if (spoonacularResponse.ok) {
            const spoonacularData = await spoonacularResponse.json();
            
            if (spoonacularData.results && spoonacularData.results.length > 0) {
              console.log(`✅ Found in Spoonacular with term "${searchTerm}"`);
              return {
                source: 'spoonacular',
                translation: translation,
                results: spoonacularData.results,
                searchTerm: searchTerm
              };
            }
          }
        } catch (error) {
          console.log(`❌ Spoonacular search failed for "${searchTerm}": ${error}`);
        }
      }

      // Step 4: Generate with Gemini if not found anywhere (last resort)
      console.log(`🤖 Using Gemini to generate ingredient for "${args.ingredientName}" (not found in Spoonacular)`);
      
      const geminiPrompt = `
Create detailed ingredient data for: "${args.ingredientName}"

${translation.isRegional ? `This is a regional ingredient from ${translation.region}.` : ''}

Provide a JSON response:
{
  "name": "ingredient name in English",
  "originalName": "original input name",
  "category": "appropriate category",
  "possibleUnits": ["piece", "cup", "tablespoon"],
  "nutrition": {
    "calories": 25,
    "protein": 1,
    "fat": 0,
    "carbs": 6,
    "fiber": 2,
    "sugar": 3
  },
  "description": "brief description"
}

Return only valid JSON.
`;

      const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: geminiPrompt }] }]
        }),
      });

      if (!geminiResponse.ok) {
        throw new Error(`Gemini generation error: ${geminiResponse.status}`);
      }

      const geminiData = await geminiResponse.json();
      const geminiText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
      const cleanGeminiText = geminiText?.replace(/```json\n?/, '').replace(/```\n?$/, '').trim();
      
      let geminiIngredient;
      try {
        geminiIngredient = JSON.parse(cleanGeminiText || '{}');
      } catch {
        geminiIngredient = {
          name: args.ingredientName,
          originalName: args.ingredientName,
          category: "Other",
          possibleUnits: ["piece"],
          nutrition: { calories: 50, protein: 1, fat: 0, carbs: 10, fiber: 1, sugar: 2 }
        };
      }

      // Generate unique ID
      const createHash = (str: string): number => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          const char = str.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash;
        }
        return Math.abs(hash);
      };
      
      const uniqueId = 900000 + (createHash(args.ingredientName.toLowerCase().trim()) % 99999);

      const enhancedIngredient = {
        ...geminiIngredient,
        id: uniqueId,
        image: "/placeholder-recipe.svg",
        isRegional: translation.isRegional,
        region: translation.region,
        alternativeNames: translation.alternativeNames
      };

      return {
        source: 'gemini',
        translation: translation,
        results: [enhancedIngredient],
        searchTerm: args.ingredientName
      };

    } catch (error) {
      console.error(`❌ Smart search failed for "${args.ingredientName}":`, error);
      throw error;
    }
  },
});

// Generate diverse recipes for different meal types
export const generateDiverseRecipes = action({
  args: { 
    ingredients: v.array(v.string()),
    mealTypes: v.array(v.string()), // ["breakfast", "lunch", "dinner"]
    targetCount: v.number(),
    userId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY;
    
    if (!GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured in server environment");
    }

    console.log(`🍳 Generating ${args.targetCount} diverse recipes for meal types: ${args.mealTypes.join(', ')}`);

    try {
      const recipes = [];
      const recipesPerMealType = Math.ceil(args.targetCount / args.mealTypes.length);

      for (const mealType of args.mealTypes) {
        console.log(`🕐 Generating ${recipesPerMealType} ${mealType} recipes...`);
        
        const mealPrompt = `
Generate ${recipesPerMealType} diverse ${mealType} recipes using these ingredients: ${args.ingredients.join(", ")}

CRITICAL REQUIREMENTS:
- All recipes must serve EXACTLY 3 people
- Use as many of the provided ingredients as possible
- Generate DIFFERENT cooking methods and styles for variety
- Include complete nutritional information
- Provide step-by-step instructions

For ${mealType}, focus on:
${mealType === 'breakfast' ? '- Quick preparation (15-30 minutes)\n- Energizing and light dishes\n- Include proteins and healthy carbs' : ''}
${mealType === 'lunch' ? '- Balanced nutrition\n- Moderate preparation time (20-45 minutes)\n- Filling but not too heavy' : ''}
${mealType === 'dinner' ? '- More elaborate preparation allowed (30-60 minutes)\n- Hearty and satisfying\n- Can include multiple courses' : ''}

Provide a JSON response:
{
  "recipes": [
    {
      "title": "Recipe Name",
      "servings": 3,
      "readyInMinutes": 30,
      "mealType": "${mealType}",
      "summary": "Brief appetizing description",
      "instructions": [
        "Step 1: Detailed instruction",
        "Step 2: Detailed instruction",
        "Step 3: Detailed instruction"
      ],
      "extendedIngredients": [
        {
          "id": 1001,
          "name": "ingredient name",
          "amount": 2,
          "unit": "cups",
          "original": "2 cups of ingredient name"
        }
      ],
      "nutrition": {
        "calories": 350,
        "protein": 25,
        "fat": 12,
        "carbs": 35,
        "fiber": 5,
        "sugar": 8
      },
      "cuisines": ["International"],
      "dishTypes": ["${mealType}"],
      "diets": [],
      "healthScore": 85,
      "cookingMethod": "sautéing/baking/grilling/etc"
    }
  ]
}

IMPORTANT: 
- Each recipe must use a different primary cooking method
- Vary the cuisine types (Italian, Asian, Mexican, Mediterranean, etc.)
- Include realistic cooking times for ${mealType}
- Nutritional values should be appropriate for 3 servings
- Return only valid JSON

Available ingredients: ${args.ingredients.join(", ")}
`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: mealPrompt }] }]
          }),
        });

        if (!response.ok) {
          console.error(`❌ Gemini error for ${mealType}: ${response.status}`);
          continue;
        }

        const data = await response.json();
        const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        const cleanText = generatedText?.replace(/```json\n?/, '').replace(/```\n?$/, '').trim();
        
        try {
          const parsed = JSON.parse(cleanText || '{}');
          if (parsed.recipes && Array.isArray(parsed.recipes)) {
            // Generate unique IDs and enhance recipes
            const enhancedRecipes = parsed.recipes.map((recipe: Record<string, unknown>, index: number) => {
              const createHash = (str: string): number => {
                let hash = 0;
                for (let i = 0; i < str.length; i++) {
                  const char = str.charCodeAt(i);
                  hash = ((hash << 5) - hash) + char;
                  hash = hash & hash;
                }
                return Math.abs(hash);
              };
              
              const uniqueId = 800000 + createHash(`${mealType}-${recipe.title || ''}-${index}`.toLowerCase()) % 199999;
              
              return {
                ...recipe,
                id: uniqueId,
                spoonacularId: uniqueId,
                image: "/placeholder-recipe.svg",
                servings: 3, // Enforce 3 servings
                mealType: mealType,
                sourceApi: "gemini",
                dishTypes: [mealType, ...((recipe.dishTypes as string[]) || [])],
                createdAt: Date.now(),
                updatedAt: Date.now()
              };
            });
            
            recipes.push(...enhancedRecipes);
            console.log(`✅ Generated ${enhancedRecipes.length} ${mealType} recipes`);
          }
        } catch (parseError) {
          console.error(`❌ Failed to parse ${mealType} recipes:`, parseError);
        }
      }

      // Cache generated recipes in globalRecipes table
      const cachedRecipes = [];
      for (const recipe of recipes) {
        try {
          // Generate a hash for caching
          const recipeHash = crypto.createHash("md5")
            .update(`${recipe.title}-${args.ingredients.join(',')}-${recipe.mealType}`)
            .digest("hex");

          const recipeId = await ctx.runMutation(api.recipes.cacheRecipeFromGemini, {
            title: recipe.title,
            image: recipe.image || "/placeholder-recipe.svg",
            servings: recipe.servings || 3,
            readyInMinutes: recipe.readyInMinutes || 30,
            summary: recipe.summary || "AI-generated recipe",
            instructions: recipe.instructions || [],
            extendedIngredients: recipe.extendedIngredients || [],
            nutrition: recipe.nutrition,
            cuisines: recipe.cuisines || [],
            dishTypes: recipe.dishTypes || [],
            diets: recipe.diets || [],
            healthScore: recipe.healthScore,
            geminiHash: recipeHash
          });
          
          cachedRecipes.push({ _id: recipeId, ...recipe });
          console.log(`✅ Cached Gemini recipe: "${recipe.title}"`);
        } catch (error) {
          console.error(`❌ Failed to cache recipe "${recipe.title}":`, error);
          // Still include the recipe even if caching fails
          cachedRecipes.push(recipe);
        }
      }

      console.log(`🎉 Total generated: ${recipes.length} recipes, cached: ${cachedRecipes.length}`);
      return {
        recipes: cachedRecipes,
        source: 'gemini',
        totalGenerated: recipes.length,
        cachedCount: cachedRecipes.length
      };

    } catch (error) {
      console.error(`❌ Diverse recipe generation failed:`, error);
      throw error;
    }
  },
});

// Search Spoonacular ingredients (server-side API call)
export const searchSpoonacularIngredients = action({
  args: { 
    query: v.string(),
    userId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;
    
    if (!SPOONACULAR_API_KEY) {
      throw new Error("Spoonacular API key not configured in server environment");
    }

    console.log(`🔍 Searching Spoonacular for ingredients: "${args.query}"`);

    try {
      const spoonacularUrl = new URL("https://api.spoonacular.com/food/ingredients/search");
      spoonacularUrl.searchParams.append("query", args.query);
      spoonacularUrl.searchParams.append("number", "10");
      spoonacularUrl.searchParams.append("addChildren", "true");
      spoonacularUrl.searchParams.append("apiKey", SPOONACULAR_API_KEY);

      const response = await fetch(spoonacularUrl.toString());
      
      if (!response.ok) {
        throw new Error(`Spoonacular API error: ${response.status}`);
      }

      const data = await response.json();
      
      console.log(`📦 Found ${data.results?.length || 0} ingredients for "${args.query}"`);
      
      return data.results || [];

    } catch (error) {
      console.error(`❌ Spoonacular ingredient search failed for "${args.query}":`, error);
      throw error;
    }
  },
});

// Search Spoonacular recipes (server-side API call)
export const searchSpoonacularRecipes = action({
  args: { 
    ingredients: v.array(v.string()),
    userId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;
    
    if (!SPOONACULAR_API_KEY) {
      throw new Error("Spoonacular API key not configured in server environment");
    }

    console.log(`🔍 Searching Spoonacular for recipes with ingredients: ${args.ingredients.join(", ")}`);

    try {
      const spoonacularUrl = new URL("https://api.spoonacular.com/recipes/findByIngredients");
      spoonacularUrl.searchParams.append("ingredients", args.ingredients.join(","));
      spoonacularUrl.searchParams.append("number", "10");
      spoonacularUrl.searchParams.append("ranking", "1");
      spoonacularUrl.searchParams.append("ignorePantry", "true");
      spoonacularUrl.searchParams.append("apiKey", SPOONACULAR_API_KEY);

      const response = await fetch(spoonacularUrl.toString());
      
      if (!response.ok) {
        throw new Error(`Spoonacular API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Get detailed recipe information for each result
      const detailedRecipes = await Promise.all(
        (data || []).slice(0, 5).map(async (recipe: { id: number; title: string; image: string }) => {
          try {
            const detailUrl = new URL(`https://api.spoonacular.com/recipes/${recipe.id}/information`);
            detailUrl.searchParams.append("includeNutrition", "true");
            detailUrl.searchParams.append("apiKey", SPOONACULAR_API_KEY);

            const detailResponse = await fetch(detailUrl.toString());
            if (detailResponse.ok) {
              const detailData = await detailResponse.json() as Record<string, unknown>;
              return {
                ...recipe,
                ...detailData,
                // Ensure consistent structure
                servings: (detailData.servings as number) || 3,
                readyInMinutes: (detailData.readyInMinutes as number) || 30,
                summary: (detailData.summary as string) || "Delicious recipe",
                instructions: ((detailData.analyzedInstructions as Array<{ steps: Array<{ step: string }> }>)?.[0]?.steps?.map((step) => step.step) || []).filter((instruction: string) => instruction && instruction !== 'undefined' && instruction.trim() !== ''),
                nutrition: detailData.nutrition ? {
                  calories: Math.round(((detailData.nutrition as Record<string, unknown>).calories as number || 0) / ((detailData.servings as number) || 3)),
                  protein: Math.round(parseFloat(String((detailData.nutrition as Record<string, unknown>).protein || "0").replace("g", "")) / ((detailData.servings as number) || 3)),
                  fat: Math.round(parseFloat(String((detailData.nutrition as Record<string, unknown>).fat || "0").replace("g", "")) / ((detailData.servings as number) || 3)),
                  carbs: Math.round(parseFloat(String((detailData.nutrition as Record<string, unknown>).carbohydrates || "0").replace("g", "")) / ((detailData.servings as number) || 3)),
                  fiber: Math.round(parseFloat(String((detailData.nutrition as Record<string, unknown>).fiber || "0").replace("g", "")) / ((detailData.servings as number) || 3)),
                  sugar: Math.round(parseFloat(String((detailData.nutrition as Record<string, unknown>).sugar || "0").replace("g", "")) / ((detailData.servings as number) || 3))
                } : undefined
              };
            }
            return recipe;
          } catch (error) {
            console.error(`❌ Failed to get details for recipe ${recipe.id}:`, error);
            return recipe;
          }
        })
      );
      
      console.log(`📦 Found ${detailedRecipes.length} detailed recipes`);
      
      return detailedRecipes;

    } catch (error) {
      console.error(`❌ Spoonacular recipe search failed:`, error);
      throw error;
    }
  },
}); 