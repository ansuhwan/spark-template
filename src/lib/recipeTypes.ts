export interface RecipeStep {
  step: number
  description: string
  time_minutes: number
}

export interface RecommendedRecipe {
  title: string
  cuisine_type: '한식' | '중식' | '양식' | '일식' | string
  cook_time: number
  difficulty: '쉬움' | '보통' | '어려움' | string
  calories: number
  protein: number
  carbs: number
  fat: number
  ingredients_from_fridge: string[]
  ingredients_additional: string[]
  steps: RecipeStep[]
  tip: string
}

export interface RecipeRecommendationResponse {
  recipes: RecommendedRecipe[]
}

export interface CookedRecipeHistory {
  title: string
  cookedAt: string
  usedIngredients: string[]
}
