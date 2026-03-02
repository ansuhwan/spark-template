import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import type { AllergyType, DietType, FixedFilters } from "@/lib/filterTypes"
import { ALLERGY_LABELS, DIET_LABELS } from "@/lib/filterTypes"

interface FilterSettingsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: FixedFilters
  onFiltersChange: (filters: FixedFilters) => void
}

export function FilterSettings({ open, onOpenChange, filters, onFiltersChange }: FilterSettingsProps) {
  const [customAllergyInput, setCustomAllergyInput] = useState("")
  const [dislikedInput, setDislikedInput] = useState("")

  const toggleAllergy = (allergy: AllergyType) => {
    const newAllergies = filters.allergies.includes(allergy)
      ? filters.allergies.filter(a => a !== allergy)
      : [...filters.allergies, allergy]
    onFiltersChange({ ...filters, allergies: newAllergies })
  }

  const toggleDiet = (diet: DietType) => {
    const newDiets = filters.dietTypes.includes(diet)
      ? filters.dietTypes.filter(d => d !== diet)
      : [...filters.dietTypes, diet]
    onFiltersChange({ ...filters, dietTypes: newDiets })
  }

  const addCustomAllergy = () => {
    if (customAllergyInput.trim()) {
      onFiltersChange({
        ...filters,
        customAllergies: [...filters.customAllergies, customAllergyInput.trim()]
      })
      setCustomAllergyInput("")
    }
  }

  const removeCustomAllergy = (index: number) => {
    onFiltersChange({
      ...filters,
      customAllergies: filters.customAllergies.filter((_, i) => i !== index)
    })
  }

  const addDisliked = () => {
    if (dislikedInput.trim()) {
      onFiltersChange({
        ...filters,
        dislikedIngredients: [...filters.dislikedIngredients, dislikedInput.trim()]
      })
      setDislikedInput("")
    }
  }

  const removeDisliked = (index: number) => {
    onFiltersChange({
      ...filters,
      dislikedIngredients: filters.dislikedIngredients.filter((_, i) => i !== index)
    })
  }

  const allergies: AllergyType[] = ['egg', 'peanut', 'shellfish', 'wheat', 'soy', 'nuts', 'dairy', 'fish']
  const diets: DietType[] = ['vegan', 'halal']

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>알레르기 및 제외 재료 설정</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div>
            <h3 className="text-sm font-semibold mb-3">알레르기</h3>
            <div className="flex flex-wrap gap-2">
              {allergies.map(allergy => (
                <Button
                  key={allergy}
                  variant={filters.allergies.includes(allergy) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleAllergy(allergy)}
                  className={cn(
                    "transition-colors",
                    filters.allergies.includes(allergy) && "bg-accent text-accent-foreground"
                  )}
                >
                  {ALLERGY_LABELS[allergy]}
                </Button>
              ))}
            </div>

            <div className="mt-4">
              <p className="text-sm text-muted-foreground mb-2">기타 알레르기 추가</p>
              <div className="flex gap-2">
                <Input
                  placeholder="예: 새우, 오징어"
                  value={customAllergyInput}
                  onChange={(e) => setCustomAllergyInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addCustomAllergy()}
                />
                <Button onClick={addCustomAllergy} size="icon" variant="outline">
                  <Plus size={20} />
                </Button>
              </div>
              {filters.customAllergies.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {filters.customAllergies.map((allergy, index) => (
                    <Badge key={index} variant="secondary" className="gap-1">
                      {allergy}
                      <button
                        onClick={() => removeCustomAllergy(index)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X size={14} />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">싫어하는 재료</h3>
            <div className="flex gap-2">
              <Input
                placeholder="예: 고수, 미나리, 파"
                value={dislikedInput}
                onChange={(e) => setDislikedInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addDisliked()}
              />
              <Button onClick={addDisliked} size="icon" variant="outline">
                <Plus size={20} />
              </Button>
            </div>
            {filters.dislikedIngredients.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {filters.dislikedIngredients.map((ingredient, index) => (
                  <Badge key={index} variant="secondary" className="gap-1">
                    {ingredient}
                    <button
                      onClick={() => removeDisliked(index)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X size={14} />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">식이 제한</h3>
            <div className="flex flex-wrap gap-2">
              {diets.map(diet => (
                <Button
                  key={diet}
                  variant={filters.dietTypes.includes(diet) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleDiet(diet)}
                  className={cn(
                    "transition-colors",
                    filters.dietTypes.includes(diet) && "bg-accent text-accent-foreground"
                  )}
                >
                  {DIET_LABELS[diet]}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button onClick={() => onOpenChange(false)}>
            저장
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
