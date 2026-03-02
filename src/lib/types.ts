export type StorageMethod = 'fridge' | 'freezer' | 'room'

export type Category = 
  | 'vegetable'
  | 'fruit'
  | 'meat'
  | 'seafood'
  | 'dairy'
  | 'seasoning'
  | 'grain'
  | 'processed'
  | 'other'

export interface Ingredient {
  id: string
  name: string
  category: Category
  quantity?: string
  storageMethod: StorageMethod
  expiryDate: string
  addedDate: string
}

export const CATEGORY_LABELS: Record<Category, string> = {
  vegetable: '채소',
  fruit: '과일',
  meat: '육류',
  seafood: '해산물',
  dairy: '유제품',
  seasoning: '양념/소스',
  grain: '곡물/면',
  processed: '가공식품',
  other: '기타',
}

export const CATEGORY_ICONS: Record<Category, string> = {
  vegetable: '🥦',
  fruit: '🍎',
  meat: '🥩',
  seafood: '🐟',
  dairy: '🧀',
  seasoning: '🧂',
  grain: '🌾',
  processed: '🥫',
  other: '📦',
}

export const STORAGE_LABELS: Record<StorageMethod, string> = {
  fridge: '냉장',
  freezer: '냉동',
  room: '실온',
}

export const DEFAULT_EXPIRY_DAYS: Record<Category, number> = {
  vegetable: 7,
  fruit: 5,
  meat: 3,
  seafood: 2,
  dairy: 7,
  seasoning: 90,
  grain: 180,
  processed: 14,
  other: 14,
}

export const COMMON_INGREDIENTS = [
  '계란', '양파', '마늘', '대파', '감자', '당근', '무', '배추', '고추', '파프리카',
  '상추', '시금치', '깻잎', '버섯', '애호박', '가지', '브로콜리', '양배추', '토마토',
  '사과', '바나나', '딸기', '포도', '수박', '참외', '귤', '오렌지', '배', '복숭아',
  '닭가슴살', '돼지고기', '소고기', '삼겹살', '닭다리', '닭날개', '베이컨', '소시지',
  '고등어', '연어', '참치', '명태', '오징어', '새우', '조개', '낙지', '문어',
  '우유', '요거트', '치즈', '버터', '생크림', '두유', '두부',
  '간장', '고추장', '된장', '쌈장', '참기름', '식용유', '올리브유', '식초', '소금', '설탕', '후추',
  '쌀', '라면', '국수', '파스타', '빵', '밀가루', '찹쌀', '현미',
  '김치', '햄', '어묵', '만두', '떡', '참치캔', '스팸', '콩', '견과류',
]
