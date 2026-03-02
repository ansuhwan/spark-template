import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Warning, Fire } from "@phosphor-icons/react"
import { useState } from "react"

export function HomeTab() {
  const [activeCategory, setActiveCategory] = useState<'all' | 'fridge' | 'freezer' | 'room'>('all')

  const categories = [
    { id: 'all' as const, label: '전체' },
    { id: 'fridge' as const, label: '냉장' },
    { id: 'freezer' as const, label: '냉동' },
    { id: 'room' as const, label: '실온' },
  ]

  return (
    <div className="pb-24">
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm z-10 border-b border-border">
        <div className="px-4 py-4">
          <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
            오늘냉털 🧊
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        <Card className="bg-destructive/10 border-destructive/30 p-4">
          <div className="flex items-start gap-3">
            <Warning size={24} weight="fill" className="text-destructive flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-destructive mb-1">유통기한 임박 재료</h3>
              <p className="text-sm text-destructive/80">
                현재 유통기한이 임박한 재료가 없습니다
              </p>
            </div>
          </div>
        </Card>

        <div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4">
            {categories.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveCategory(id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeCategory === id
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">재료 목록</h2>
            <Button size="sm" variant="outline" className="gap-2">
              <Plus size={16} />
              추가
            </Button>
          </div>

          <Card className="p-6 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                <Fire size={32} className="text-muted-foreground" />
              </div>
              <div>
                <p className="text-base font-medium text-foreground mb-1">
                  아직 등록된 재료가 없어요
                </p>
                <p className="text-sm text-muted-foreground">
                  재료를 스캔하거나 직접 추가해보세요
                </p>
              </div>
              <Button className="gap-2 mt-2">
                <Plus size={18} />
                재료 추가하기
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <button className="fixed bottom-20 right-4 w-16 h-16 rounded-full bg-accent text-accent-foreground shadow-lg flex items-center justify-center font-semibold text-sm hover:shadow-xl transition-shadow">
        파먹기<br/>시작!
      </button>
    </div>
  )
}
