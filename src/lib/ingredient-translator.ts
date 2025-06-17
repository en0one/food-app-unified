// Diccionario de traducción de ingredientes comunes de español a inglés
const SPANISH_TO_ENGLISH_INGREDIENTS: Record<string, string> = {
  // Vegetales
  "tomate": "tomato",
  "tomates": "tomatoes",
  "cebolla": "onion",
  "cebollas": "onions",
  "ajo": "garlic",
  "ajos": "garlic",
  "zanahoria": "carrot",
  "zanahorias": "carrots",
  "papa": "potato",
  "papas": "potatoes",
  "patata": "potato",
  "patatas": "potatoes",
  "pimiento": "pepper",
  "pimientos": "peppers",
  "chile": "chili",
  "chiles": "chilies",
  "ají": "chili",
  "ajíes": "chilies",
  "espinaca": "spinach",
  "espinacas": "spinach",
  "lechuga": "lettuce",
  "apio": "celery",
  "brócoli": "broccoli",
  "coliflor": "cauliflower",
  "pepino": "cucumber",
  "pepinos": "cucumbers",
  "calabaza": "pumpkin",
  "calabacín": "zucchini",
  "berenjena": "eggplant",
  
  // Frutas
  "manzana": "apple",
  "manzanas": "apples",
  "plátano": "banana",
  "plátanos": "bananas",
  "banana": "banana",
  "bananas": "bananas",
  "naranja": "orange",
  "naranjas": "oranges",
  "limón": "lemon",
  "limones": "lemons",
  "lima": "lime",
  "limas": "limes",
  "uva": "grape",
  "uvas": "grapes",
  "fresa": "strawberry",
  "fresas": "strawberries",
  "frutilla": "strawberry",
  "frutillas": "strawberries",
  "pera": "pear",
  "peras": "pears",
  "durazno": "peach",
  "duraznos": "peaches",
  "melocotón": "peach",
  "melocotones": "peaches",
  "piña": "pineapple",
  "ananá": "pineapple",
  "mango": "mango",
  "mangos": "mangoes",
  
  // Carnes
  "pollo": "chicken",
  "res": "beef",
  "carne": "meat",
  "cerdo": "pork",
  "pescado": "fish",
  "salmón": "salmon",
  "atún": "tuna",
  "camarón": "shrimp",
  "camarones": "shrimp",
  "langostino": "shrimp",
  "langostinos": "shrimp",
  "jamón": "ham",
  "chorizo": "chorizo",
  "tocino": "bacon",
  "panceta": "bacon",
  
  // Lácteos
  "leche": "milk",
  "queso": "cheese",
  "mantequilla": "butter",
  "manteca": "butter",
  "yogur": "yogurt",
  "yogurt": "yogurt",
  "crema": "cream",
  "nata": "cream",
  "huevo": "egg",
  "huevos": "eggs",
  
  // Granos y cereales
  "arroz": "rice",
  "avena": "oats",
  "trigo": "wheat",
  "maíz": "corn",
  "quinoa": "quinoa",
  "cebada": "barley",
  "centeno": "rye",
  
  // Legumbres
  "frijol": "bean",
  "frijoles": "beans",
  "frijol rojo": "kidney bean",
  "frijoles rojos": "kidney beans",
  "frijol negro": "black bean",
  "frijoles negros": "black beans",
  "frijol blanco": "white bean",
  "frijoles blancos": "white beans",
  "frijol pinto": "pinto bean",
  "frijoles pintos": "pinto beans",
  "poroto": "bean",
  "porotos": "beans",
  "poroto colorado": "kidney bean",
  "porotos colorados": "kidney beans",
  "judía": "bean",
  "judías": "beans",
  "judía roja": "kidney bean",
  "judías rojas": "kidney beans",
  "lenteja": "lentil",
  "lentejas": "lentils",
  "garbanzo": "chickpea",
  "garbanzos": "chickpeas",
  "arveja": "pea",
  "arvejas": "peas",
  "guisante": "pea",
  "guisantes": "peas",
  
  // Especias y condimentos
  "sal": "salt",
  "pimienta": "pepper",
  "azúcar": "sugar",
  "canela": "cinnamon",
  "comino": "cumin",
  "orégano": "oregano",
  "tomillo": "thyme",
  "romero": "rosemary",
  "albahaca": "basil",
  "perejil": "parsley",
  "cilantro": "cilantro",
  "cebollino": "chives",
  "cebollín": "chives",
  "jengibre": "ginger",
  "cúrcuma": "turmeric",
  "pimentón": "paprika",
  "nuez moscada": "nutmeg",
  "clavo": "clove",
  "clavos": "cloves",
  "laurel": "bay leaf",
  "vinagre": "vinegar",
  "aceite": "oil",
  "aceite de oliva": "olive oil",
  "miel": "honey",
  
  // Frutos secos
  "almendra": "almond",
  "almendras": "almonds",
  "nuez": "walnut",
  "nueces": "walnuts",
  "maní": "peanut",
  "maníes": "peanuts",
  "cacahuate": "peanut",
  "cacahuates": "peanuts",
  "avellana": "hazelnut",
  "avellanas": "hazelnuts",
  "pistacho": "pistachio",
  "pistachos": "pistachios",
  
  // Pasta y panes
  "pasta": "pasta",
  "fideos": "noodles",
  "espagueti": "spaghetti",
  "espaguetis": "spaghetti",
  "macarrones": "macaroni",
  "pan": "bread",
  "harina": "flour",
  "levadura": "yeast",
  
  // Dulces y postres
  "chocolate": "chocolate",
  "cacao": "cocoa",
  "vainilla": "vanilla",
  "azúcar morena": "brown sugar",
  "azúcar rubia": "brown sugar",
  
  // Bebidas
  "agua": "water",
  "café": "coffee",
  "té": "tea",
  "vino": "wine",
  "cerveza": "beer",
  "jugo": "juice",
  "zumo": "juice",
  
  // Otros
  "soja": "soy",
  "tofu": "tofu",
  "alga": "seaweed",
  "algas": "seaweed",
  "seta": "mushroom",
  "setas": "mushrooms",
  "hongo": "mushroom",
  "hongos": "mushrooms",
  "champiñón": "mushroom",
  "champiñones": "mushrooms",
};

// Función para traducir ingredientes de español a inglés
export function translateIngredientToEnglish(ingredient: string): string {
  const normalizedIngredient = ingredient.toLowerCase().trim();
  return SPANISH_TO_ENGLISH_INGREDIENTS[normalizedIngredient] || ingredient;
}

// Función para procesar una lista de ingredientes separados por comas
export function processIngredientList(input: string): string[] {
  return input
    .split(',')
    .map(ingredient => ingredient.trim())
    .filter(ingredient => ingredient.length > 0)
    .map(ingredient => translateIngredientToEnglish(ingredient));
}

// Función para detectar si un ingrediente está en español
export function isSpanishIngredient(ingredient: string): boolean {
  const normalizedIngredient = ingredient.toLowerCase().trim();
  return normalizedIngredient in SPANISH_TO_ENGLISH_INGREDIENTS;
}

// Función para obtener sugerencias de ingredientes en español
export function getSpanishIngredientSuggestions(query: string): string[] {
  const normalizedQuery = query.toLowerCase();
  
  return Object.keys(SPANISH_TO_ENGLISH_INGREDIENTS)
    .filter(ingredient => ingredient.includes(normalizedQuery))
    .slice(0, 8); // Limitamos a 8 sugerencias
}

// Función para obtener la traducción inversa (inglés a español)
export function translateIngredientToSpanish(ingredient: string): string {
  const normalizedIngredient = ingredient.toLowerCase().trim();
  
  // Buscar la traducción inversa
  const spanishIngredient = Object.entries(SPANISH_TO_ENGLISH_INGREDIENTS)
    .find(([, english]) => english.toLowerCase() === normalizedIngredient);
  
  return spanishIngredient ? spanishIngredient[0] : ingredient;
}

// Función inteligente que busca tanto en español como en inglés
export function smartIngredientSearch(query: string): {
  originalQuery: string;
  translatedQuery: string;
  isTranslated: boolean;
  suggestions: string[];
} {
  const originalQuery = query.trim();
  const translatedQuery = translateIngredientToEnglish(originalQuery);
  const isTranslated = translatedQuery !== originalQuery;
  const suggestions = getSpanishIngredientSuggestions(originalQuery);
  
  return {
    originalQuery,
    translatedQuery,
    isTranslated,
    suggestions,
  };
}

// Función para mostrar nombres de ingredientes según el idioma de la UI
export function getDisplayIngredientName(englishName: string, currentLanguage: 'es' | 'en'): string {
  if (currentLanguage === 'en') {
    return englishName;
  }
  
  // Para español, buscar la traducción
  return translateIngredientToSpanish(englishName);
} 