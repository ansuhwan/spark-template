import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Funnel, Sparkle, Clock, Flame } from "@phosphor-icons/react"

export function RecipeTab() {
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
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">필터 설정</h3>
            <Button size="sm" variant="outline" className="gap-2">
              <Funnel size={16} />
              조정
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">전체 요리</Badge>
            <Badge variant="secondary">30분 이하</Badge>
            <Badge variant="secondary">칼로리 제한 없음</Badge>
          </div>
        </Card>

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

        <Card className="p-4 bg-accent/5 border-accent/20 hidden">
          <div className="flex gap-4">
            <div className="w-24 h-24 rounded-lg bg-secondary flex-shrink-0"></div>
            <div className="flex-1">
              <h3 className="font-semibold mb-1">김치볶음밥</h3>
              <div className="flex gap-2 mb-2">
                <Badge variant="outline" className="text-xs gap-1">
                  <Clock size={12} />
                  15분
                </Badge>
                <Badge variant="outline" className="text-xs gap-1">
                  <Flame size={12} />
                  450kcal
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">
                간단하게 만들 수 있는 김치볶음밥 레시피
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
