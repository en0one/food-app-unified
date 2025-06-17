import { GlobalRecipe } from "@/types";

// Store para manejar la persistencia de recetas generadas
export class RecipeStore {
  private static readonly STORAGE_KEY = 'recetify-generated-recipes';
  private static readonly USER_KEY_PREFIX = 'user-';

  // Guardar recetas generadas para un usuario específico
  static saveGeneratedRecipes(userId: string, recipes: GlobalRecipe[]): void {
    if (typeof window === 'undefined') return;
    
    try {
      const userKey = `${this.USER_KEY_PREFIX}${userId}`;
      const data = {
        recipes,
        timestamp: Date.now(),
        userId,
      };
      
      localStorage.setItem(`${this.STORAGE_KEY}-${userKey}`, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving generated recipes:', error);
    }
  }

  // Obtener recetas generadas para un usuario específico
  static getGeneratedRecipes(userId: string): GlobalRecipe[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const userKey = `${this.USER_KEY_PREFIX}${userId}`;
      const stored = localStorage.getItem(`${this.STORAGE_KEY}-${userKey}`);
      
      if (!stored) return [];
      
      const data = JSON.parse(stored);
      
      // Verificar que los datos sean válidos y no muy antiguos (24 horas)
      const isValid = data.userId === userId && 
                     data.recipes && 
                     Array.isArray(data.recipes) &&
                     (Date.now() - data.timestamp < 24 * 60 * 60 * 1000);
      
      return isValid ? data.recipes : [];
    } catch (error) {
      console.error('Error loading generated recipes:', error);
      return [];
    }
  }

  // Limpiar recetas generadas para un usuario específico
  static clearGeneratedRecipes(userId: string): void {
    if (typeof window === 'undefined') return;
    
    try {
      const userKey = `${this.USER_KEY_PREFIX}${userId}`;
      localStorage.removeItem(`${this.STORAGE_KEY}-${userKey}`);
    } catch (error) {
      console.error('Error clearing generated recipes:', error);
    }
  }

  // Verificar si hay recetas guardadas
  static hasGeneratedRecipes(userId: string): boolean {
    return this.getGeneratedRecipes(userId).length > 0;
  }

  // Obtener información de la última generación
  static getLastGenerationInfo(userId: string): { timestamp: number; count: number } | null {
    if (typeof window === 'undefined') return null;
    
    try {
      const userKey = `${this.USER_KEY_PREFIX}${userId}`;
      const stored = localStorage.getItem(`${this.STORAGE_KEY}-${userKey}`);
      
      if (!stored) return null;
      
      const data = JSON.parse(stored);
      
      if (data.userId === userId && data.timestamp && data.recipes) {
        return {
          timestamp: data.timestamp,
          count: data.recipes.length,
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting last generation info:', error);
      return null;
    }
  }
} 