# API Optimization Strategy

## Overview

Recetify implements an intelligent API caching system to minimize external API calls to Spoonacular and Gemini while providing fast, responsive user experience.

## Architecture

### Cache-First Approach

```
User Request → Local Convex Cache → External API (if needed) → Cache Result → Return Data
```

## Optimization Strategies

### 1. **Ingredient Caching**

#### Process:
1. User searches "tomate"
2. System searches `globalIngredients` table in Convex
3. If found: Return cached data ✅
4. If not found: Call Spoonacular API → Cache result → Return data

#### Benefits:
- **Speed**: Instant results for previously searched ingredients
- **Cost**: Saves API quota for repeated searches
- **Offline**: Cached ingredients work without internet

#### Code Example:
```typescript
const localResult = await convex.query(api.ingredients.searchIngredient, {
  query: "tomate",
  userId,
});

if (!localResult.needsApiCall) {
  // Use cached data - no API call needed!
  return localResult.ingredients;
}

// Only call API if not cached
const apiResult = await spoonacularAPI.search("tomate");
```

### 2. **Recipe Caching**

#### Smart Caching by Ingredients:
- **Hash-based caching**: Generate MD5 hash of ingredient combinations
- **Partial matching**: Find recipes with 70%+ ingredient overlap
- **Source tracking**: Track whether recipe came from Spoonacular or Gemini

#### Example Workflow:
```
User Ingredients: ["chicken", "rice", "tomato"]
↓
Generate Hash: "abc123def456"
↓
Check Convex for existing recipes with this hash
↓
If found: Return cached recipes
If not: Call API → Cache with hash → Return recipes
```

### 3. **Usage Analytics**

Track API usage to optimize:
- **Request frequency**: How often each endpoint is called
- **Cache hit rates**: Percentage of requests served from cache
- **Cost monitoring**: Track API quota usage

## Database Schema

### Global Cache Tables

```typescript
// Shared ingredient data (global cache)
globalIngredients: {
  spoonacularId: number,
  name: string,
  image: string,
  category: string,
  // ... cached from Spoonacular
}

// Shared recipe data (global cache) 
globalRecipes: {
  spoonacularId?: number,
  geminiHash?: string,
  title: string,
  ingredients: array,
  // ... cached from APIs
}
```

### User-Specific Tables

```typescript
// User's personal pantry
userPantry: {
  userId: string,
  ingredientId: Id<"globalIngredients">, // Reference to global cache
  amount?: number,
  unit?: string
}

// User's recipe collection
userRecipes: {
  userId: string,
  recipeId: Id<"globalRecipes">, // Reference to global cache
  status: "to_cook" | "cooked" | "favorite"
}
```

## Performance Benefits

### Before Optimization:
```
User searches "chicken" → Spoonacular API call (100ms + API quota)
Another user searches "chicken" → Another API call (100ms + API quota)
```

### After Optimization:
```
User 1 searches "chicken" → Spoonacular API call → Cache result
User 2 searches "chicken" → Convex cache (10ms, no API quota used) ✅
User 3 searches "chicken" → Convex cache (10ms, no API quota used) ✅
```

## API Quota Management

### Spoonacular Limits (Free Tier):
- 150 requests/day
- Rate limit: 1 request/second

### Optimization Impact:
- **Without caching**: 150 ingredient searches max/day
- **With caching**: Potentially thousands of searches (mostly from cache)

### Smart Request Prioritization:
1. **High Priority**: New ingredients never seen before
2. **Medium Priority**: Recipe generation with new ingredient combinations  
3. **Low Priority**: Repeated searches (served from cache)

## Monitoring & Analytics

### Real-time Metrics:
- Cache hit rate percentage
- API requests saved
- Response time improvements
- User satisfaction (faster responses)

### Usage Logging:
```typescript
// Track every API call
apiUsageLog: {
  apiName: "spoonacular" | "gemini",
  endpoint: string,
  queryHash: string,
  requestCount: number,
  lastUsed: timestamp
}
```

## Implementation Benefits

### For Users:
- ⚡ **Faster responses** (cache vs API)
- 🔄 **Offline capabilities** (cached data)
- 🎯 **Better recommendations** (more data = better matching)

### For Developers:
- 💰 **Cost efficiency** (fewer API calls)
- 📊 **Analytics insights** (usage patterns)
- 🚀 **Scalability** (shared cache benefits all users)

### For Business:
- 💵 **Lower API costs** (free tier lasts longer)
- 👥 **Better user experience** (faster app)
- 📈 **Growth potential** (can serve more users with same API quota)

## Future Enhancements

1. **Machine Learning**: Predict which ingredients/recipes to pre-cache
2. **Cache Warming**: Proactively cache popular ingredients
3. **Geographic Optimization**: Cache based on regional food preferences
4. **Temporal Optimization**: Cache seasonal ingredients more aggressively 