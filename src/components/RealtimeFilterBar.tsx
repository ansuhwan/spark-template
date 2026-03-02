import { Button } from "@/components/ui/button"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { ArrowCounterClockwise } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import type { HealthFilter, CuisineType, TimeLimit, RealtimeFilters } from "@/lib/filterTypes"
import { HEALTH_FILTER_LABELS, CUISINE_LABELS, TIME_LIMIT_LABELS } from "@/lib/filterTypes"

interface RealtimeFilterBarProps {
  filters: RealtimeFilters
  onFiltersChange: (filters: RealtimeFilters) => void
}

export function RealtimeFilterBar({ filters, onFiltersChange }: RealtimeFilterBarProps) {
  const healthFilters: HealthFilter[] = ['all', 'low-calorie', 'high-protein', 'diet', 'keto', 'vegan', 'balanced']
  const cuisineTypes: CuisineType[] = ['all', 'korean', 'chinese', 'western', 'japanese']
  const timeLimits: TimeLimit[] = [10, 20, 30, 0]

  const setHealthFilter = (filter: HealthFilter) => {
    onFiltersChange({ ...filters, healthFilter: filter })
  }

  const setCuisineType = (cuisine: CuisineType) => {
    onFiltersChange({ ...filters, cuisineType: cuisine })
  }

  const setTimeLimit = (time: TimeLimit) => {
    onFiltersChange({ ...filters, timeLimit: time })
  }

  const resetFilters = () => {
    onFiltersChange({
      healthFilter: 'all',
      cuisineType: 'all',
      timeLimit: 0
    })
  }

  const hasActiveFilters = filters.healthFilter !== 'all' || filters.cuisineType !== 'all' || filters.timeLimit !== 0

  return (
    <div className="space-y-4 pb-4">
      <div>
        <h3 className="text-sm font-medium mb-2 text-muted-foreground">건강식 필터</h3>
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-2">
            {healthFilters.map(filter => (
              <Button
                key={filter}
                size="sm"
                variant={filters.healthFilter === filter ? "default" : "outline"}
                onClick={() => setHealthFilter(filter)}
                className={cn(
                  "flex-shrink-0 transition-colors",
                  filters.healthFilter === filter
                    ? "bg-accent text-accent-foreground hover:bg-accent/90"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {HEALTH_FILTER_LABELS[filter]}
              </Button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-2 text-muted-foreground">요리 종류</h3>
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-2">
            {cuisineTypes.map(cuisine => (
              <Button
                key={cuisine}
                size="sm"
                variant={filters.cuisineType === cuisine ? "default" : "outline"}
                onClick={() => setCuisineType(cuisine)}
                className={cn(
                  "flex-shrink-0 transition-colors",
                  filters.cuisineType === cuisine
                    ? "bg-accent text-accent-foreground hover:bg-accent/90"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {CUISINE_LABELS[cuisine]}
              </Button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-2 text-muted-foreground">조리 시간</h3>
        <div className="flex gap-2 flex-wrap">
          {timeLimits.map(time => (
            <Button
              key={time}
              size="sm"
              variant={filters.timeLimit === time ? "default" : "outline"}
              onClick={() => setTimeLimit(time)}
              className={cn(
                "flex-shrink-0 transition-colors",
                filters.timeLimit === time
                  ? "bg-accent text-accent-foreground hover:bg-accent/90"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {TIME_LIMIT_LABELS[time]}
            </Button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={resetFilters}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowCounterClockwise size={16} />
          필터 초기화
        </Button>
      )}
    </div>
  )
}
