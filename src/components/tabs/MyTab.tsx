import { useState } from "react"
import { useKV } from "@github/spark/hooks"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { FilterSettings } from "@/components/FilterSettings"
import { User, Crown, CaretRight, Bell, Shield, Question } from "@phosphor-icons/react"
import type { FixedFilters } from "@/lib/filterTypes"

const DEFAULT_FILTERS: FixedFilters = {
  allergies: [],
  customAllergies: [],
  dislikedIngredients: [],
  dietTypes: []
}

export function MyTab() {
  const [filterDialogOpen, setFilterDialogOpen] = useState(false)
  const [fixedFilters, setFixedFilters] = useKV<FixedFilters>("user-fixed-filters", DEFAULT_FILTERS)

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
            <button className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors">
              <div className="flex items-center gap-3">
                <Bell size={20} className="text-muted-foreground" />
                <span className="text-sm font-medium">알림 설정</span>
              </div>
              <CaretRight size={20} className="text-muted-foreground" />
            </button>
            <button className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors">
              <div className="flex items-center gap-3">
                <Question size={20} className="text-muted-foreground" />
                <span className="text-sm font-medium">도움말</span>
              </div>
              <CaretRight size={20} className="text-muted-foreground" />
            </button>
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
