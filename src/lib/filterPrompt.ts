import type { AllFilters, RealtimeFilters, FixedFilters } from './filterTypes'
import { ALLERGY_LABELS, DIET_LABELS } from './filterTypes'

export function buildFilterPrompt(filters: AllFilters, ingredients: string[]): string {
  const conditions: string[] = []

  if (filters.healthFilter !== 'all') {
    switch (filters.healthFilter) {
      case 'low-calorie':
        conditions.push('- 500kcal 이하의 저칼로리 요리')
        break
      case 'high-protein':
        conditions.push('- 단백질 30g 이상의 고단백 요리')
        break
      case 'diet':
        conditions.push('- 다이어트에 적합한 건강한 요리 (낮은 칼로리, 높은 영양가)')
        break
      case 'keto':
        conditions.push('- 키토제닉 다이어트 적합 (저탄수화물, 고지방)')
        break
      case 'vegan':
        conditions.push('- 비건/채식 요리 (동물성 재료 완전 제외)')
        break
      case 'balanced':
        conditions.push('- 균형잡힌 영양소 (탄수화물, 단백질, 지방 균형)')
        break
    }
  }

  if (filters.cuisineType !== 'all') {
    const cuisineMap = {
      korean: '한식',
      chinese: '중식',
      western: '양식',
      japanese: '일식'
    }
    conditions.push(`- ${cuisineMap[filters.cuisineType]} 스타일`)
  }

  if (filters.timeLimit > 0) {
    conditions.push(`- 조리시간 ${filters.timeLimit}분 이내`)
  }

  const allExcludedItems: string[] = []

  if (filters.allergies.length > 0) {
    const allergyDetails = filters.allergies.map(a => {
      const label = ALLERGY_LABELS[a]
      let detail = ''
      switch (a) {
        case 'egg':
          detail = '(계란, 달걀, 마요네즈 등 계란 함유 제품 포함)'
          break
        case 'peanut':
          detail = '(땅콩버터, 땅콩가루, 땅콩오일 포함)'
          break
        case 'shellfish':
          detail = '(새우, 게, 랍스터, 조개류 등)'
          break
        case 'wheat':
          detail = '(밀가루, 빵, 면류, 글루텐 함유 제품 포함)'
          break
        case 'soy':
          detail = '(두부, 간장, 된장, 콩기름 등 대두 제품 포함)'
          break
        case 'nuts':
          detail = '(아몬드, 호두, 캐슈넛, 피스타치오 등)'
          break
        case 'dairy':
          detail = '(우유, 치즈, 버터, 요거트, 생크림 등)'
          break
        case 'fish':
          detail = '(생선류 전체, 피쉬소스 포함)'
          break
      }
      return `${label} ${detail}`
    })
    allergyDetails.forEach(item => allExcludedItems.push(item))
  }

  if (filters.customAllergies.length > 0) {
    filters.customAllergies.forEach(item => allExcludedItems.push(item))
  }

  if (filters.dislikedIngredients.length > 0) {
    filters.dislikedIngredients.forEach(item => {
      allExcludedItems.push(`${item} (대체 재료 제안 가능)`)
    })
  }

  if (allExcludedItems.length > 0) {
    conditions.push(`- 제외 재료: ${allExcludedItems.join(', ')}`)
  }

  if (filters.dietTypes.length > 0) {
    const dietLabels = filters.dietTypes.map(d => DIET_LABELS[d])
    conditions.push(`- 식이 제한: ${dietLabels.join(', ')} 준수`)
  }

  const ingredientList = ingredients.join(', ')
  
  if (conditions.length === 0) {
    return `냉장고 재료: ${ingredientList}\n\n위 재료로 만들 수 있는 맛있는 레시피를 추천해주세요.`
  }

  return `냉장고 재료: ${ingredientList}

조건:
${conditions.join('\n')}

위 조건을 모두 충족하는 레시피를 추천해주세요.`
}

export function getDefaultFixedFilters(): FixedFilters {
  return {
    allergies: [],
    customAllergies: [],
    dislikedIngredients: [],
    dietTypes: []
  }
}

export function getDefaultRealtimeFilters(): RealtimeFilters {
  return {
    healthFilter: 'all',
    cuisineType: 'all',
    timeLimit: 0
  }
}
