export type AllergyType = 'egg' | 'peanut' | 'shellfish' | 'wheat' | 'soy' | 'nuts' | 'dairy' | 'fish'

export type DietType = 'vegan' | 'halal'

export type HealthFilter = 'all' | 'low-calorie' | 'high-protein' | 'diet' | 'keto' | 'vegan' | 'balanced'

export type CuisineType = 'all' | 'korean' | 'chinese' | 'western' | 'japanese'

export type TimeLimit = 10 | 20 | 30 | 0

export interface FixedFilters {
  allergies: AllergyType[]
  customAllergies: string[]
  dislikedIngredients: string[]
  dietTypes: DietType[]
}

export interface RealtimeFilters {
  healthFilter: HealthFilter
  cuisineType: CuisineType
  timeLimit: TimeLimit
}

export interface AllFilters extends FixedFilters, RealtimeFilters {}

export const ALLERGY_LABELS: Record<AllergyType, string> = {
  egg: '달걀',
  peanut: '땅콩',
  shellfish: '갑각류',
  wheat: '밀(글루텐)',
  soy: '대두',
  nuts: '견과류',
  dairy: '유제품',
  fish: '생선'
}

export const DIET_LABELS: Record<DietType, string> = {
  vegan: '비건/채식',
  halal: '할랄/코셔'
}

export const HEALTH_FILTER_LABELS: Record<HealthFilter, string> = {
  all: '전체',
  'low-calorie': '저칼로리',
  'high-protein': '고단백',
  diet: '다이어트',
  keto: '키토',
  vegan: '비건/채식',
  balanced: '균형잡힌'
}

export const CUISINE_LABELS: Record<CuisineType, string> = {
  all: '전체',
  korean: '한식🇰🇷',
  chinese: '중식🇨🇳',
  western: '양식🇮🇹',
  japanese: '일식🇯🇵'
}

export const TIME_LIMIT_LABELS: Record<TimeLimit, string> = {
  10: '10분⚡',
  20: '20분⏱',
  30: '30분⏰',
  0: '제한없음'
}
