import { useKV } from "@github/spark/hooks"
import { useEffect, useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Sparkle } from "@phosphor-icons/react"
import { motion } from "framer-motion"
import { differenceInDays } from "date-fns"
import { RealtimeFilterBar } from "@/components/RealtimeFilterBar"
import { toast } from "sonner"
import { buildAiRecipePrompt } from "@/lib/recipePrompt"
import type { Ingredient } from "@/lib/types"
import type { CookedRecipeHistory, RecipeRecommendationResponse, RecommendedRecipe } from "@/lib/recipeTypes"
import { HEALTH_FILTER_LABELS, CUISINE_LABELS, TIME_LIMIT_LABELS } from "@/lib/filterTypes"
import type { RealtimeFilters, FixedFilters, AllFilters } from "@/lib/filterTypes"

const DEFAULT_REALTIME_FILTERS: RealtimeFilters = {
  healthFilter: 'all',
  cuisineType: 'all',
  timeLimit: 0
}

const DEFAULT_FIXED_FILTERS: FixedFilters = {
  allergies: [],
  customAllergies: [],
  dislikedIngredients: [],
  dietTypes: []
}

export function RecipeTab() {
  const [ingredients, setIngredients] = useKV<Ingredient[]>("ingredients", [])
  const [savedRecipes, setSavedRecipes] = useKV<RecommendedRecipe[]>("saved-recipes", [])
  const [recipeHistory, setRecipeHistory] = useKV<CookedRecipeHistory[]>("recipe-history", [])
  const [, setShoppingItems] = useKV<string[]>("shopping-items", [])
  const [priorityIngredients, setPriorityIngredients] = useKV<string[]>("recipe-priority-ingredients", [])
  const [realtimeFilters, setRealtimeFilters] = useKV<RealtimeFilters>(
    "user-realtime-filters",
    DEFAULT_REALTIME_FILTERS
  )

  const [fixedFilters] = useKV<FixedFilters>(
    "user-fixed-filters",
    DEFAULT_FIXED_FILTERS
  )

  const allFilters: AllFilters = {
    ...(fixedFilters || DEFAULT_FIXED_FILTERS),
    ...(realtimeFilters || DEFAULT_REALTIME_FILTERS)
  }

  const [isLoading, setIsLoading] = useState(false)
  const [recipes, setRecipes] = useState<RecommendedRecipe[]>([])
  const [selectedRecipe, setSelectedRecipe] = useState<RecommendedRecipe | null>(null)
  const [usageModalOpen, setUsageModalOpen] = useState(false)

  const fridgeIngredients = useMemo(() => {
    return (ingredients || []).slice().sort((a, b) => {
      const aDays = differenceInDays(new Date(a.expiryDate), new Date())
      const bDays = differenceInDays(new Date(b.expiryDate), new Date())
      return aDays - bDays
    })
  }, [ingredients])

  const filterTags = useMemo(() => {
    const currentFilters = realtimeFilters || DEFAULT_REALTIME_FILTERS
    const tags: string[] = []
    if (currentFilters.cuisineType !== 'all') {
      tags.push(CUISINE_LABELS[currentFilters.cuisineType].replace(/[🇰🇷🇨🇳🇮🇹🇯🇵]/g, ''))
    }
    if (currentFilters.healthFilter !== 'all') {
      tags.push(HEALTH_FILTER_LABELS[currentFilters.healthFilter])
    }
    if (currentFilters.timeLimit !== 0) {
      tags.push(TIME_LIMIT_LABELS[currentFilters.timeLimit].replace(/[⚡⏱⏰]/g, ''))
    }
    return tags
  }, [realtimeFilters])

  const parseRecipeResponse = (responseText: string): RecipeRecommendationResponse => {
    const cleaned = responseText.replace(/```json\s*|```/g, '').trim()
    const parsed = JSON.parse(cleaned)
    if (!parsed?.recipes || !Array.isArray(parsed.recipes)) {
      throw new Error('Invalid recipe response')
    }
    return parsed as RecipeRecommendationResponse
  }

  const handleRecommendRecipes = async (priorityNames: string[] = []) => {
    if (fridgeIngredients.length === 0) {
      toast.error('냉장고에 등록된 재료가 없어요. 먼저 재료를 추가해주세요.')
      return
    }

    setIsLoading(true)
    setSelectedRecipe(null)

    try {
      const prioritySet = new Set(priorityNames)
      const sortedIngredients = fridgeIngredients.slice().sort((a, b) => {
        const aPriority = prioritySet.has(a.name) ? 1 : 0
        const bPriority = prioritySet.has(b.name) ? 1 : 0
        return bPriority - aPriority
      })

      const ingredientsList = sortedIngredients.map((ingredient) => {
        const days = differenceInDays(new Date(ingredient.expiryDate), new Date())
        const expiryHint = days <= 3 ? ` (유통기한 임박 D-${Math.max(days, 0)})` : ''
        const priorityHint = prioritySet.has(ingredient.name) ? ' (우선 사용)' : ''
        return `${ingredient.name}${ingredient.quantity ? ` ${ingredient.quantity}` : ''}${expiryHint}${priorityHint}`
      })

      const prompt = buildAiRecipePrompt(allFilters, ingredientsList)

      const [response] = await Promise.all([
        window.spark.llm(prompt, 'gpt-4o-mini', true),
        new Promise((resolve) => setTimeout(resolve, 2200)),
      ])

      const parsed = parseRecipeResponse(response)
      setRecipes(parsed.recipes.slice(0, 3))
      setPriorityIngredients([])
    } catch (error) {
      console.error('레시피 추천 실패:', error)
      toast.error('레시피 추천에 실패했습니다. 다시 시도해주세요.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!priorityIngredients || priorityIngredients.length === 0 || isLoading) return
    handleRecommendRecipes(priorityIngredients)
  }, [priorityIngredients])

  const handleSaveRecipe = (recipe: RecommendedRecipe) => {
    const alreadySaved = (savedRecipes || []).some((saved) => saved.title === recipe.title)
    if (alreadySaved) {
      toast.info('이미 저장된 레시피입니다')
      return
    }
    setSavedRecipes((current) => [...(current || []), recipe])
    toast.success('레시피가 저장되었습니다')
  }

  const handleAddMissingToShopping = (recipe: RecommendedRecipe) => {
    const missing = recipe.ingredients_additional || []
    if (missing.length === 0) {
      toast.success('추가로 필요한 재료가 없어요!')
      return
    }

    setShoppingItems((current) => {
      const existing = current || []
      const merged = Array.from(new Set([...existing, ...missing]))
      return merged
    })

    toast.success(`부족 재료 ${missing.length}개를 장보기에 추가했습니다`)
  }

  const decrementQuantity = (quantity?: string): string | null => {
    if (!quantity) return null
    const match = quantity.match(/(\d+)(.*)/)
    if (!match) return null
    const amount = Number(match[1])
    const unit = match[2] || ''
    if (Number.isNaN(amount) || amount <= 1) return null
    return `${amount - 1}${unit}`.trim()
  }

  const applyIngredientUsage = (mode: 'deduct' | 'complete') => {
    if (!selectedRecipe) return
    const historyEntry: CookedRecipeHistory = {
      title: selectedRecipe.title,
      cookedAt: new Date().toISOString(),
      usedIngredients: selectedRecipe.ingredients_from_fridge,
    }
    const usedNames = new Set(selectedRecipe.ingredients_from_fridge)

    setIngredients((current) => {
      const source = current || []
      const updated: Ingredient[] = []

      for (const ingredient of source) {
        if (!usedNames.has(ingredient.name)) {
          updated.push(ingredient)
          continue
        }

        if (mode === 'complete') {
          continue
        }

        const nextQuantity = decrementQuantity(ingredient.quantity)
        if (nextQuantity === null) {
          continue
        }
        updated.push({ ...ingredient, quantity: nextQuantity })
      }

      return updated
    })

    setUsageModalOpen(false)
    setRecipeHistory((current) => [historyEntry, ...(current || [])])
    toast.success(mode === 'deduct' ? '재료 수량을 차감했습니다' : '사용 재료를 완료 처리했습니다')
  }

  if (selectedRecipe) {
    const nutrition = [
      { label: '칼로리', value: selectedRecipe.calories, unit: 'kcal', max: 700 },
      { label: '탄수화물', value: selectedRecipe.carbs, unit: 'g', max: 100 },
      { label: '단백질', value: selectedRecipe.protein, unit: 'g', max: 70 },
      { label: '지방', value: selectedRecipe.fat, unit: 'g', max: 60 },
    ]

    return (
      <div className="pb-24 px-4 py-6 space-y-4">
        <Button variant="ghost" className="px-0" onClick={() => setSelectedRecipe(null)}>
          ← 추천 목록으로 돌아가기
        </Button>

        <Card className="p-4 space-y-3">
          <h1 className="text-2xl font-bold text-foreground">{selectedRecipe.title}</h1>
          <div className="flex flex-wrap gap-2">
            <Badge>{selectedRecipe.cuisine_type}</Badge>
            {filterTags.map((tag) => (
              <Badge key={tag} variant="secondary">{tag}</Badge>
            ))}
            <Badge variant="outline">{selectedRecipe.cook_time}분</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            🔥 {selectedRecipe.calories}kcal | 🥩 단백질 {selectedRecipe.protein}g | ⏱ {selectedRecipe.cook_time}분 | 난이도: {selectedRecipe.difficulty}
          </p>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="text-lg font-semibold">필요한 재료</h2>
          <div className="space-y-2">
            {selectedRecipe.ingredients_from_fridge.map((item) => (
              <div key={`fridge-${item}`} className="flex items-center justify-between rounded-md border p-3">
                <span className="text-sm">✅ {item}</span>
                <Badge className="bg-success text-success-foreground">냉장고 보유</Badge>
              </div>
            ))}
            {selectedRecipe.ingredients_additional.map((item) => (
              <div key={`extra-${item}`} className="flex items-center justify-between rounded-md border p-3">
                <span className="text-sm">🛒 {item}</span>
                <Button size="sm" variant="outline" onClick={() => {
                  setShoppingItems((current) => Array.from(new Set([...(current || []), item])))
                  toast.success(`${item}을(를) 장보기에 추가했습니다`)
                }}>
                  장보기에 추가
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="text-lg font-semibold">요리 방법</h2>
          <div className="space-y-3">
            {selectedRecipe.steps.map((step) => (
              <div key={step.step} className="rounded-md border p-3">
                <p className="font-medium">Step {step.step}. {step.description}</p>
                <p className="text-xs text-muted-foreground mt-1">예상 시간: {step.time_minutes}분</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">💡 {selectedRecipe.tip}</p>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="text-lg font-semibold">영양 정보</h2>
          <div className="space-y-3">
            {nutrition.map((item) => {
              const percentage = Math.min((item.value / item.max) * 100, 100)
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>{item.label}</span>
                    <span className="font-medium">{item.value}{item.unit}</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full bg-accent" style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        <Button className="w-full h-12 text-base" onClick={() => setUsageModalOpen(true)}>
          요리 시작!
        </Button>

        <div className="grid grid-cols-3 gap-2">
          <Button variant="outline" className="h-12" onClick={() => handleSaveRecipe(selectedRecipe)}>
            ❤️ 레시피 저장
          </Button>
          <Button variant="outline" className="h-12" onClick={() => handleAddMissingToShopping(selectedRecipe)}>
            🛒 부족 재료 장보기에 추가
          </Button>
          <Button className="h-12" onClick={handleRecommendRecipes}>
            🔄 다른 레시피 보기
          </Button>
        </div>

        <Dialog open={usageModalOpen} onOpenChange={setUsageModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>사용 재료 처리 방식</DialogTitle>
              <DialogDescription>
                요리에 사용된 냉장고 재료를 수량 차감할지, 사용 완료 처리할지 선택해주세요.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="sm:justify-between">
              <Button variant="outline" onClick={() => applyIngredientUsage('deduct')}>
                수량 차감
              </Button>
              <Button onClick={() => applyIngredientUsage('complete')}>
                사용 완료 처리
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  return (
    <div className="pb-24 px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">AI 레시피 추천</h1>
        <p className="text-sm text-muted-foreground mt-1">
          보유한 재료로 만들 수 있는 맞춤 레시피를 찾아드려요
        </p>
      </div>

      <div className="space-y-4">
        <Card className="p-4">
          <RealtimeFilterBar
            filters={realtimeFilters || DEFAULT_REALTIME_FILTERS}
            onFiltersChange={(newFilters) => setRealtimeFilters(newFilters)}
          />
        </Card>

        <Button className="w-full h-14 gap-2 text-base bg-accent hover:bg-accent/90" onClick={handleRecommendRecipes}>
          <Sparkle size={20} weight="fill" />
          파먹기 시작!
        </Button>

        <div className="pt-4">
          <h2 className="text-lg font-semibold mb-4">추천 레시피</h2>

          {isLoading ? (
            <Card className="p-8 text-center">
              <div className="flex flex-col items-center gap-4">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                  className="w-14 h-14 rounded-full border-4 border-secondary border-t-accent"
                />
                <p className="text-base font-medium text-foreground">
                  오늘냉털 AI가 레시피를 찾고 있어요...
                </p>
                <p className="text-sm text-muted-foreground">잠시만 기다려주세요</p>
              </div>
            </Card>
          ) : recipes.length === 0 ? (
            <Card className="p-6 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                  <Sparkle size={32} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-base font-medium text-foreground mb-1">👨‍🍳 파먹기 버튼을 눌러 AI 레시피를 받아보세요!</p>
                  <p className="text-sm text-muted-foreground">필터를 적용해 맞춤 레시피를 추천받을 수 있어요</p>
                </div>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {recipes.map((recipe) => (
                <Card key={recipe.title} className="p-4 space-y-3 cursor-pointer hover:bg-accent/5 transition-colors" onClick={() => setSelectedRecipe(recipe)}>
                  <div className="h-32 rounded-lg bg-gradient-to-r from-accent/50 to-secondary" />
                  <h3 className="text-xl font-bold text-foreground">{recipe.title}</h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge>{recipe.cuisine_type}</Badge>
                    {filterTags.map((tag) => (
                      <Badge key={`${recipe.title}-${tag}`} variant="secondary">{tag}</Badge>
                    ))}
                    <Badge variant="outline">{recipe.cook_time}분</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    🔥 {recipe.calories}kcal | 🥩 단백질 {recipe.protein}g | ⏱ {recipe.cook_time}분 | 난이도: {recipe.difficulty}
                  </p>
                  <Button className="w-full" onClick={(event) => {
                    event.stopPropagation()
                    setSelectedRecipe(recipe)
                  }}>
                    레시피 보기
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
