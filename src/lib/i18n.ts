export type Language = 'es' | 'en';

export interface Translations {
  // Navigation
  virtualPantry: string;
  recipeGenerator: string;
  myCollection: string;
  appDescription: string;
  
  // Pantry
  addIngredients: string;
  ingredientsPlaceholder: string;
  multipleIngredientsTip: string;
  languageSupportTip: string;
  add: string;
  adding: string;
  myPantry: string;
  pantryEmpty: string;
  addIngredientsToStart: string;
  processing: string;
  ingredient: string;
  ingredients: string;
  
  // Messages
  successAdded: string;
  partiallyAdded: string;
  noIngredientsFound: string;
  errorAddingIngredients: string;
  of: string;
  someNotFound: string;
  
  // Recipe Generator
  generateRecipes: string;
  generating: string;
  generate: string;
  recipeResults: string;
  noRecipesFound: string;
  
  // Recipe Collection
  savedRecipes: string;
  collectionEmpty: string;
  rating: string;
  
  // Recipe Details
  recipeDetails: string;
  instructions: string;
  recipeIngredients: string;
  nutrition: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  sugar: string;
  sodium: string;
  servings: string;
  cookingTime: string;
  minutes: string;
  difficulty: string;
  cuisine: string;
  diet: string;
  close: string;
  
  // Recipe Actions
  markAsCooked: string;
  rateRecipe: string;
  cooked: string;
  notCooked: string;
  
  // Common
  general: string;
  other: string;
  search: string;
  remove: string;
  save: string;
  cancel: string;
  clearAll: string;
  confirmClearPantry: string;
  clearedPantry: string;
  errorClearingPantry: string;
  
  // Categories
  meat: string;
  seafood: string;
  vegetables: string;
  fruits: string;
  dairy: string;
  grains: string;
  spices: string;
  nuts: string;
  beverages: string;
  oils: string;
  baking: string;
  pantry: string;
  frozen: string;
  canned: string;
  condiments: string;
  bakery: string;
}

const translations: Record<Language, Translations> = {
  es: {
    // Navigation
    virtualPantry: 'Despensa Virtual',
    recipeGenerator: 'Generador de Recetas',
    myCollection: 'Mi Colección',
    appDescription: 'Tu gestor inteligente de recetas y compañero culinario',
    
    // Pantry
    addIngredients: 'Agregar Ingredientes',
    ingredientsPlaceholder: "ej., 'tomates' o 'tomates, arroz, pollo'",
    multipleIngredientsTip: 'Agrega uno o múltiples ingredientes (separa múltiples con comas)',
    languageSupportTip: 'Soporta español (tomates → tomatoes) • Usa comas para múltiples • Presiona Enter para agregar',
    add: 'Agregar',
    adding: 'Agregando...',
    myPantry: 'Mi Despensa',
    pantryEmpty: 'Tu despensa está vacía',
    addIngredientsToStart: 'Agrega ingredientes arriba para comenzar',
    processing: 'Procesando',
    ingredient: 'ingrediente',
    ingredients: 'ingredientes',
    
    // Messages
    successAdded: 'Se agregaron correctamente',
    partiallyAdded: 'Se agregaron',
    noIngredientsFound: 'No se encontraron ingredientes. Prueba con nombres diferentes.',
    errorAddingIngredients: 'Error al agregar ingredientes. Inténtalo de nuevo.',
    of: 'de',
    someNotFound: 'Algunos no se encontraron',
    
    // Recipe Generator
    generateRecipes: 'Generar Recetas',
    generating: 'Generando...',
    generate: 'Generar',
    recipeResults: 'Resultados de Recetas',
    noRecipesFound: 'No se encontraron recetas con esos ingredientes',
    
    // Recipe Collection
    savedRecipes: 'Recetas Guardadas',
    collectionEmpty: 'Tu colección está vacía',
    rating: 'Calificación',
    
    // Recipe Details
    recipeDetails: 'Detalles de la Receta',
    instructions: 'Instrucciones',
    recipeIngredients: 'Ingredientes',
    nutrition: 'Información Nutricional',
    calories: 'Calorías',
    protein: 'Proteína',
    carbs: 'Carbohidratos',
    fat: 'Grasa',
    fiber: 'Fibra',
    sugar: 'Azúcar',
    sodium: 'Sodio',
    servings: 'Porciones',
    cookingTime: 'Tiempo de Cocción',
    minutes: 'minutos',
    difficulty: 'Dificultad',
    cuisine: 'Cocina',
    diet: 'Dieta',
    close: 'Cerrar',
    
    // Recipe Actions
    markAsCooked: 'Marcar como Cocinada',
    rateRecipe: 'Calificar Receta',
    cooked: 'Cocinada',
    notCooked: 'No cocinada',
    
    // Common
    general: 'General',
    other: 'Otro',
    search: 'Buscar',
    remove: 'Eliminar',
    save: 'Guardar',
    cancel: 'Cancelar',
    clearAll: 'Limpiar Todo',
    confirmClearPantry: '¿Estás seguro de que quieres eliminar todos los',
    clearedPantry: 'Se eliminaron',
    errorClearingPantry: 'Error al limpiar la despensa',
    
    // Categories
    meat: 'Carnes',
    seafood: 'Mariscos',
    vegetables: 'Verduras',
    fruits: 'Frutas',
    dairy: 'Lácteos',
    grains: 'Granos',
    spices: 'Especias',
    nuts: 'Frutos Secos',
    beverages: 'Bebidas',
    oils: 'Aceites y Vinagres',
    baking: 'Repostería',
    pantry: 'Despensa',
    frozen: 'Congelados',
    canned: 'Enlatados',
    condiments: 'Condimentos',
    bakery: 'Panadería',
  },
  
  en: {
    // Navigation
    virtualPantry: 'Virtual Pantry',
    recipeGenerator: 'Recipe Generator',
    myCollection: 'My Collection',
    appDescription: 'Your intelligent recipe manager and culinary companion',
    
    // Pantry
    addIngredients: 'Add Ingredients',
    ingredientsPlaceholder: "e.g., 'tomatoes' or 'tomatoes, rice, chicken'",
    multipleIngredientsTip: 'Add single or multiple ingredients (separate multiple with commas)',
    languageSupportTip: 'Supports Spanish (tomates → tomatoes) • Use commas for multiple • Press Enter to add',
    add: 'Add',
    adding: 'Adding...',
    myPantry: 'My Pantry',
    pantryEmpty: 'Your pantry is empty',
    addIngredientsToStart: 'Add ingredients above to get started',
    processing: 'Processing',
    ingredient: 'ingredient',
    ingredients: 'ingredients',
    
    // Messages
    successAdded: 'Successfully added',
    partiallyAdded: 'Added',
    noIngredientsFound: 'No ingredients were found. Try different names.',
    errorAddingIngredients: 'Error adding ingredients. Please try again.',
    of: 'of',
    someNotFound: 'Some were not found',
    
    // Recipe Generator
    generateRecipes: 'Generate Recipes',
    generating: 'Generating...',
    generate: 'Generate',
    recipeResults: 'Recipe Results',
    noRecipesFound: 'No recipes found with those ingredients',
    
    // Recipe Collection
    savedRecipes: 'Saved Recipes',
    collectionEmpty: 'Your collection is empty',
    rating: 'Rating',
    
    // Recipe Details
    recipeDetails: 'Recipe Details',
    instructions: 'Instructions',
    recipeIngredients: 'Ingredients',
    nutrition: 'Nutrition Information',
    calories: 'Calories',
    protein: 'Protein',
    carbs: 'Carbohydrates',
    fat: 'Fat',
    fiber: 'Fiber',
    sugar: 'Sugar',
    sodium: 'Sodium',
    servings: 'Servings',
    cookingTime: 'Cooking Time',
    minutes: 'minutes',
    difficulty: 'Difficulty',
    cuisine: 'Cuisine',
    diet: 'Diet',
    close: 'Close',
    
    // Recipe Actions
    markAsCooked: 'Mark as Cooked',
    rateRecipe: 'Rate Recipe',
    cooked: 'Cooked',
    notCooked: 'Not cooked',
    
    // Common
    general: 'General',
    other: 'Other',
    search: 'Search',
    remove: 'Remove',
    save: 'Save',
    cancel: 'Cancel',
    clearAll: 'Clear All',
    confirmClearPantry: 'Are you sure you want to delete all',
    clearedPantry: 'Cleared',
    errorClearingPantry: 'Error clearing pantry',
    
    // Categories
    meat: 'Meat',
    seafood: 'Seafood',
    vegetables: 'Vegetables',
    fruits: 'Fruits',
    dairy: 'Dairy',
    grains: 'Grains',
    spices: 'Spices',
    nuts: 'Nuts',
    beverages: 'Beverages',
    oils: 'Oils & Vinegars',
    baking: 'Baking',
    pantry: 'Pantry',
    frozen: 'Frozen',
    canned: 'Canned',
    condiments: 'Condiments',
    bakery: 'Bakery',
  }
};

// Language context
let currentLanguage: Language = 'es'; // Default to Spanish

export function setLanguage(lang: Language) {
  currentLanguage = lang;
  if (typeof window !== 'undefined') {
    localStorage.setItem('recetify-language', lang);
  }
}

export function getCurrentLanguage(): Language {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('recetify-language') as Language;
    if (saved && (saved === 'es' || saved === 'en')) {
      currentLanguage = saved;
      return saved;
    }
  }
  return currentLanguage;
}

export function t(key: keyof Translations): string {
  const lang = getCurrentLanguage();
  return translations[lang][key] || translations['en'][key] || key;
}

// Hook for React components
export function useTranslation() {
  const currentLang = getCurrentLanguage();
  
  return {
    t,
    currentLanguage: currentLang,
    setLanguage,
    translateIngredient: (englishName: string) => {
      if (currentLang === 'en') return englishName;
      
      // Para español, buscar la traducción manual aquí para evitar dependencias circulares
      const ingredientTranslations: Record<string, string> = {
        'tomato': 'tomate',
        'tomatoes': 'tomates',
        'onion': 'cebolla',
        'onions': 'cebollas',
        'garlic': 'ajo',
        'chicken': 'pollo',
        'rice': 'arroz',
        'beef': 'carne de res',
        'pork': 'cerdo',
        'fish': 'pescado',
        'milk': 'leche',
        'cheese': 'queso',
        'bread': 'pan',
        'egg': 'huevo',
        'eggs': 'huevos',
        'potato': 'papa',
        'potatoes': 'papas',
        'carrot': 'zanahoria',
        'carrots': 'zanahorias',
        'pepper': 'pimiento',
        'peppers': 'pimientos',
        'salt': 'sal',
        'sugar': 'azúcar',
        'oil': 'aceite',
        'olive oil': 'aceite de oliva',
        'butter': 'mantequilla',
        'flour': 'harina',
        'pasta': 'pasta',
        'apple': 'manzana',
        'apples': 'manzanas',
        'banana': 'plátano',
        'bananas': 'plátanos',
        'orange': 'naranja',
        'oranges': 'naranjas',
        'lemon': 'limón',
        'lemons': 'limones',
        'mushroom': 'champiñón',
        'mushrooms': 'champiñones',
      };
      
      const lowerName = englishName.toLowerCase().trim();
      return ingredientTranslations[lowerName] || englishName;
    }
  };
}

// Category translation helper
export function translateCategory(category: string): string {
  const categoryMap: Record<string, keyof Translations> = {
    'Meat': 'meat',
    'Seafood': 'seafood',
    'Vegetables': 'vegetables',
    'Fruits': 'fruits',
    'Dairy': 'dairy',
    'Grains': 'grains',
    'Spices': 'spices',
    'Nuts': 'nuts',
    'Beverages': 'beverages',
    'Oils & Vinegars': 'oils',
    'Baking': 'baking',
    'Pantry': 'pantry',
    'Frozen': 'frozen',
    'Canned': 'canned',
    'Condiments': 'condiments',
    'Bakery': 'bakery',
    'Other': 'other',
  };
  
  const key = categoryMap[category];
  return key ? t(key) : category;
} 