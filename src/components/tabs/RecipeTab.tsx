import { useKV } from "@github/spark/hooks"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sparkle } from "@phosphor-icons/react"
import { RealtimeFilterBar } from "@/components/RealtimeFilterBar"
import { FilterPromptDemo } from "@/components/FilterPromptDemo"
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

        <FilterPromptDemo filters={allFilters} />

        <Button className="w-full h-14 gap-2 text-base">
          <Sparkle size={20} weight="fill" />
          레시피 추천받기
        </Button>

        <div className="pt-4">
          <h2 className="text-lg font-semibold mb-4">추천 레시피</h2>
          
          <Card className="p-6 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                <Sparkle size={32} className="text-muted-foreground" />
              </div>
              <div>
                <p className="text-base font-medium text-foreground mb-1">
                  레시피를 추천받아보세요
                </p>
                <p className="text-sm text-muted-foreground">
                  위 버튼을 눌러 AI 레시피를 생성할 수 있어요
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
