import type { AllFilters } from './filterTypes'
import { ALLERGY_LABELS, CUISINE_LABELS, DIET_LABELS, HEALTH_FILTER_LABELS, TIME_LIMIT_LABELS } from './filterTypes'

function buildFilterConditions(filters: AllFilters): string {
  const conditions: string[] = []

  if (filters.healthFilter !== 'all') {
    conditions.push(`- 건강 필터: ${HEALTH_FILTER_LABELS[filters.healthFilter]}`)
  }

  if (filters.cuisineType !== 'all') {
    conditions.push(`- 요리 스타일: ${CUISINE_LABELS[filters.cuisineType]}`)
  }

  if (filters.timeLimit !== 0) {
    conditions.push(`- 조리시간: ${TIME_LIMIT_LABELS[filters.timeLimit]} 이내`)
  }

  const excluded: string[] = []
  if (filters.allergies.length > 0) {
    filters.allergies.forEach((item) => excluded.push(ALLERGY_LABELS[item]))
  }
  if (filters.customAllergies.length > 0) {
    excluded.push(...filters.customAllergies)
  }
  if (filters.dislikedIngredients.length > 0) {
    excluded.push(...filters.dislikedIngredients)
  }
  if (excluded.length > 0) {
    conditions.push(`- 제외 재료: ${excluded.join(', ')}`)
  }

  if (filters.dietTypes.length > 0) {
    conditions.push(`- 식이 제한: ${filters.dietTypes.map((diet) => DIET_LABELS[diet]).join(', ')}`)
  }

  if (conditions.length === 0) {
    return '- 별도 필터 없음 (기본 추천)'
  }

  return conditions.join('\n')
}

export function buildAiRecipePrompt(filters: AllFilters, ingredients: string[]): string {
  const ingredientList = ingredients.length > 0 ? ingredients.join(', ') : '현재 등록된 재료 없음'
  const filterConditions = buildFilterConditions(filters)

  return `너는 한국요리 전문 AI 셰프입니다.
사용자의 냉장고 재료로 만들 수 있는 레시피 3개를 추천해주세요.

현재 냉장고 재료:
${ingredientList}

조건:
${filterConditions}

반드시 아래 JSON 형식으로만 응답해주세요:
{
  "recipes": [
    {
      "title": "요리명",
      "cuisine_type": "한식/중식/양식/일식",
      "cook_time": 15,
      "difficulty": "쉬움/보통/어려움",
      "calories": 350,
      "protein": 25,
      "carbs": 30,
      "fat": 12,
      "ingredients_from_fridge": ["재료1", "재료2"],
      "ingredients_additional": ["추가재료1"],
      "steps": [
        {"step": 1, "description": "설명", "time_minutes": 5},
        {"step": 2, "description": "설명", "time_minutes": 10}
      ],
      "tip": "요리 팁"
    }
  ]
}

규칙:
- 냉장고 재료를 최대한 활용할 것
- 유통기한이 임박한 재료를 우선 사용할 것
- 추가 필요한 재료는 최소화할 것 (양념/소스 정도만)
- 제외 재료는 절대 포함하지 말 것
- 칼로리/영양 정보는 정확하게 계산할 것
- 3개 레시피는 서로 다른 스타일로 추천할 것
- 한국어로 응답할 것`
}
