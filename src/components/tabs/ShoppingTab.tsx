import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, ShoppingBag } from "@phosphor-icons/react"

export function ShoppingTab() {
  return (
    <div className="pb-24 px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">장보기 목록</h1>
        <p className="text-sm text-muted-foreground mt-1">
          필요한 재료를 체크리스트로 관리하세요
        </p>
      </div>

      <div className="space-y-4">
        <Button className="w-full gap-2">
          <Plus size={18} />
          재료 추가하기
        </Button>

        <Card className="p-6 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
              <ShoppingBag size={32} className="text-muted-foreground" />
            </div>
            <div>
              <p className="text-base font-medium text-foreground mb-1">
                장보기 목록이 비어있어요
              </p>
              <p className="text-sm text-muted-foreground">
                필요한 재료를 추가해보세요
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 hidden">
          <div className="space-y-3">
            {[
              { id: 1, name: '양파', checked: false },
              { id: 2, name: '계란', checked: false },
              { id: 3, name: '대파', checked: true },
            ].map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <Checkbox id={`item-${item.id}`} checked={item.checked} />
                <label
                  htmlFor={`item-${item.id}`}
                  className={`flex-1 text-sm cursor-pointer ${
                    item.checked ? 'line-through text-muted-foreground' : 'text-foreground'
                  }`}
                >
                  {item.name}
                </label>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
