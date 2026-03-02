import { useEffect, useState } from "react"
import { useKV } from "@github/spark/hooks"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { FilterSettings } from "@/components/FilterSettings"
import { User, Crown, CaretRight, Bell, Shield, Question } from "@phosphor-icons/react"
import type { CookedRecipeHistory, RecommendedRecipe } from "@/lib/recipeTypes"
import type { FixedFilters } from "@/lib/filterTypes"
import { applyThemeMode } from "@/lib/theme"

const DEFAULT_FILTERS: FixedFilters = {
  allergies: [],
  customAllergies: [],
  dislikedIngredients: [],
  dietTypes: []
}

export function MyTab() {
  const [filterDialogOpen, setFilterDialogOpen] = useState(false)
  const [fixedFilters, setFixedFilters] = useKV<FixedFilters>("user-fixed-filters", DEFAULT_FILTERS)
  const [savedRecipes] = useKV<RecommendedRecipe[]>("saved-recipes", [])
  const [recipeHistory] = useKV<CookedRecipeHistory[]>("recipe-history", [])
  const [notificationEnabled, setNotificationEnabled] = useKV<boolean>('notification-enabled', false)
  const [darkMode, setDarkMode] = useKV<boolean>('dark-mode', false)
  const [darkModeLocal, setDarkModeLocal] = useState(darkMode || false)

  useEffect(() => {
    setDarkModeLocal(darkMode || false)
  }, [darkMode])

  const handleDarkModeToggle = (checked: boolean) => {
    setDarkModeLocal(checked)
    applyThemeMode(checked)
    window.dispatchEvent(new CustomEvent('theme-change', { detail: checked }))
    setDarkMode(checked)
  }

  const handleNotificationToggle = async (checked: boolean) => {
    if (checked && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
    setNotificationEnabled(checked)
  }

  return (
    <div className="pb-24 px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">MY</h1>
      </div>

      <div className="space-y-6">
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src="" />
              <AvatarFallback className="bg-accent text-accent-foreground">
                <User size={32} />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-lg">사용자님</h3>
                <Badge variant="secondary" className="gap-1">
                  <Crown size={12} weight="fill" />
                  Free
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">user@example.com</p>
            </div>
          </div>
        </Card>

        <div>
          <h2 className="text-lg font-semibold mb-3">필터 설정</h2>
          <Card className="divide-y">
            <button 
              className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
              onClick={() => setFilterDialogOpen(true)}
            >
              <div className="flex items-center gap-3">
                <Shield size={20} className="text-muted-foreground" />
                <div className="text-left">
                  <div className="text-sm font-medium">알레르기 및 제외 재료</div>
                  {fixedFilters && (fixedFilters.allergies.length > 0 || 
                    fixedFilters.customAllergies.length > 0 || 
                    fixedFilters.dislikedIngredients.length > 0 ||
                    fixedFilters.dietTypes.length > 0) && (
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {[
                        ...fixedFilters.allergies,
                        ...fixedFilters.customAllergies,
                        ...fixedFilters.dislikedIngredients
                      ].slice(0, 3).join(', ')}
                      {([
                        ...fixedFilters.allergies,
                        ...fixedFilters.customAllergies,
                        ...fixedFilters.dislikedIngredients
                      ].length > 3) && '...'}
                    </div>
                  )}
                </div>
              </div>
              <CaretRight size={20} className="text-muted-foreground" />
            </button>
          </Card>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-3">설정</h2>
          <Card className="divide-y">
            <div className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Question size={20} className="text-muted-foreground" />
                <span className="text-sm font-medium">다크모드</span>
              </div>
              <Switch checked={darkModeLocal} onCheckedChange={handleDarkModeToggle} />
            </div>
            <div className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Bell size={20} className="text-muted-foreground" />
                <span className="text-sm font-medium">알림 설정</span>
              </div>
              <Switch checked={notificationEnabled || false} onCheckedChange={handleNotificationToggle} />
            </div>
            <button className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors">
              <div className="flex items-center gap-3">
                <Question size={20} className="text-muted-foreground" />
                <span className="text-sm font-medium">도움말</span>
              </div>
              <CaretRight size={20} className="text-muted-foreground" />
            </button>
          </Card>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-3">저장된 레시피</h2>
          <Card className="p-4">
            {(savedRecipes || []).length === 0 ? (
              <p className="text-sm text-muted-foreground">아직 저장된 레시피가 없어요</p>
            ) : (
              <div className="space-y-2">
                {(savedRecipes || []).slice(0, 5).map((recipe) => (
                  <div key={recipe.title} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{recipe.title}</span>
                    <span className="text-muted-foreground">{recipe.cook_time}분</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-3">요리 히스토리</h2>
          <Card className="p-4">
            {(recipeHistory || []).length === 0 ? (
              <p className="text-sm text-muted-foreground">아직 요리 기록이 없어요</p>
            ) : (
              <div className="space-y-2">
                {(recipeHistory || []).slice(0, 5).map((item) => (
                  <div key={`${item.title}-${item.cookedAt}`} className="text-sm">
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.cookedAt).toLocaleString('ko-KR')} · {item.usedIngredients.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="text-center text-xs text-muted-foreground pt-4">
          버전 1.0.0
        </div>
      </div>

      <FilterSettings
        open={filterDialogOpen}
        onOpenChange={setFilterDialogOpen}
        filters={fixedFilters || DEFAULT_FILTERS}
        onFiltersChange={(newFilters) => setFixedFilters(newFilters)}
      />
    </div>
  )
}
