import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Scroll } from "@phosphor-icons/react"
import { buildFilterPrompt } from "@/lib/filterPrompt"
import type { AllFilters } from "@/lib/filterTypes"

interface FilterPromptDemoProps {
  filters: AllFilters
  ingredientsList?: string[]
}

export function FilterPromptDemo({ filters, ingredientsList = [] }: FilterPromptDemoProps) {
  const exampleIngredients = ingredientsList.length > 0 
    ? ingredientsList 
    : ['계란 6개', '양파 2개', '닭가슴살 300g', '두부 1모', '간장', '마늘 5쪽']

  const prompt = buildFilterPrompt(filters, exampleIngredients)

  const hasActiveFilters = 
    filters.healthFilter !== 'all' ||
    filters.cuisineType !== 'all' ||
    filters.timeLimit !== 0 ||
    filters.allergies.length > 0 ||
    filters.customAllergies.length > 0 ||
    filters.dislikedIngredients.length > 0 ||
    filters.dietTypes.length > 0

  return (
    <Card className="p-4 bg-muted/30 border-muted">
      <div className="flex items-center gap-2 mb-3">
        <Scroll size={18} className="text-muted-foreground" />
        <h3 className="text-sm font-semibold text-foreground">
          AI 프롬프트 미리보기
        </h3>
      </div>
      
      {hasActiveFilters ? (
        <div className="bg-background rounded-lg p-3 border text-xs font-mono whitespace-pre-wrap leading-relaxed text-muted-foreground">
          {prompt}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          필터를 선택하면 AI에게 보낼 프롬프트가 여기에 표시됩니다
        </p>
      )}

      <p className="text-xs text-muted-foreground mt-3">
        💡 선택한 필터가 자동으로 AI 프롬프트에 반영되어 맞춤 레시피를 생성합니다
      </p>
    </Card>
  )
}
