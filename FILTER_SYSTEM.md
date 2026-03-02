# 스마트 필터 시스템

오늘냉털의 핵심 차별화 기능인 4종류 스마트 필터 시스템입니다.

## 구조

### A. 고정 필터 (Fixed Filters) - MY 탭
프로필에서 1회 설정하면 모든 레시피 추천에 자동 적용되는 필터입니다.

**1. 알레르기 설정**
- 8종 프리셋 토글 버튼: 달걀, 땅콩, 갑각류, 밀(글루텐), 대두, 견과류, 유제품, 생선
- 선택 시 파란색으로 활성화
- "기타 알레르기 추가" 텍스트 입력란

**2. 싫어하는 재료**
- 텍스트 입력 + 자동완성
- 태그(chip) 형태로 표시, X 버튼으로 제거

**3. 식이 제한**
- 2개 토글 버튼: 비건/채식, 할랄/코셔
- 복수 선택 가능

### B. 실시간 필터 (Realtime Filters) - 레시피 탭
레시피 추천 화면 상단에서 즉시 변경 가능한 필터입니다.

**1. 건강식 필터** (칩 형태, 가로 스크롤)
- 옵션: 전체, 저칼로리, 고단백, 다이어트, 키토, 비건/채식, 균형잡힌
- 기본: "전체" 선택
- 하나만 선택 가능

**2. 요리 종류 필터** (칩 형태, 가로 스크롤)
- 옵션: 전체, 한식🇰🇷, 중식🇨🇳, 양식🇮🇹, 일식🇯🇵
- 기본: "전체" 선택
- 하나만 선택 가능

**3. 조리 시간 필터**
- 옵션: 10분⚡, 20분⏱, 30분⏰, 제한없음
- 기본: "제한없음" 선택
- 하나만 선택 가능

**필터 초기화 버튼**
- 모든 실시간 필터를 기본값으로 리셋

## 데이터 저장

모든 필터 상태는 `useKV` 훅을 사용하여 영구 저장됩니다:
- 고정 필터: `"user-fixed-filters"` 키
- 실시간 필터: `"user-realtime-filters"` 키

## 필터 → AI 프롬프트 변환

`buildFilterPrompt` 함수가 필터 설정을 AI가 이해할 수 있는 프롬프트로 자동 변환합니다.

### 예시

**입력 필터:**
- 고단백 + 한식 + 20분 + 땅콩 알레르기 + 고수 싫음

**생성되는 프롬프트:**
```
냉장고 재료: 계란 6개, 양파 2개, 닭가슴살 300g, 두부 1모, 간장, 마늘 5쪽

조건:
- 단백질 30g 이상의 고단백 요리
- 한식 스타일
- 조리시간 20분 이내
- 제외 재료: 땅콩 (땅콩버터, 땅콩가루, 땅콩오일 포함), 고수 (대체 재료 제안 가능)

위 조건을 모두 충족하는 레시피를 추천해주세요.
```

## 주요 파일

### 타입 정의
- `src/lib/filterTypes.ts` - 필터 관련 타입 및 라벨 정의

### 로직
- `src/lib/filterPrompt.ts` - 필터를 AI 프롬프트로 변환하는 로직

### 컴포넌트
- `src/components/FilterSettings.tsx` - 고정 필터 설정 다이얼로그 (MY 탭)
- `src/components/RealtimeFilterBar.tsx` - 실시간 필터 바 (레시피 탭)
- `src/components/FilterPromptDemo.tsx` - 필터 프롬프트 미리보기

### 탭
- `src/components/tabs/MyTab.tsx` - 고정 필터 설정 페이지
- `src/components/tabs/RecipeTab.tsx` - 실시간 필터 및 레시피 추천 페이지

## 사용 예시

```typescript
// 레시피 추천 시 필터 사용
import { buildFilterPrompt } from '@/lib/filterPrompt'
import type { AllFilters } from '@/lib/filterTypes'

const allFilters: AllFilters = {
  // 고정 필터 (MY 탭에서 설정)
  allergies: ['peanut'],
  customAllergies: [],
  dislikedIngredients: ['고수'],
  dietTypes: [],
  // 실시간 필터 (레시피 탭에서 설정)
  healthFilter: 'high-protein',
  cuisineType: 'korean',
  timeLimit: 20
}

const ingredients = ['계란 6개', '양파 2개', '닭가슴살 300g']
const prompt = buildFilterPrompt(allFilters, ingredients)

// prompt를 AI에게 전달하여 레시피 생성
const recipe = await spark.llm(spark.llmPrompt`${prompt}`)
```

## 시각적 피드백

- 선택된 칩: 파란색 배경 (`bg-accent`) + 흰색 텍스트 (`text-accent-foreground`)
- 미선택 칩: 흰색 배경 + 회색 텍스트 + 테두리
- 필터 초기화 버튼: 활성 필터가 있을 때만 표시
