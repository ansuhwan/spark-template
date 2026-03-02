import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Warning, Fire } from "@phosphor-icons/react"
import { useState } from "react"
import { useKV } from "@github/spark/hooks"
import { Ingredient, StorageMethod } from "@/lib/types"
import { IngredientCard } from "@/components/IngredientCard"
import { AddIngredientDialog } from "@/components/AddIngredientDialog"
import { differenceInDays } from "date-fns"
import { toast } from "sonner"

export function HomeTab() {
  const [activeCategory, setActiveCategory] = useState<'all' | 'fridge' | 'freezer' | 'room'>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null)
  const [ingredients, setIngredients] = useKV<Ingredient[]>('ingredients', [])

  const categories = [
    { id: 'all' as const, label: '전체' },
    { id: 'fridge' as const, label: '냉장' },
    { id: 'freezer' as const, label: '냉동' },
    { id: 'room' as const, label: '실온' },
  ]

  const filteredIngredients = (ingredients || []).filter(ingredient => {
    if (activeCategory === 'all') return true
    return ingredient.storageMethod === activeCategory
  })

  const expiringIngredients = (ingredients || []).filter(ingredient => {
    const daysUntilExpiry = differenceInDays(new Date(ingredient.expiryDate), new Date())
    return daysUntilExpiry <= 3 && daysUntilExpiry >= 0
  })

  const handleSaveIngredient = (ingredientData: Omit<Ingredient, 'id' | 'addedDate'>) => {
    if (editingIngredient) {
      setIngredients((current) =>
        (current || []).map(ing =>
          ing.id === editingIngredient.id
            ? { ...ingredientData, id: ing.id, addedDate: ing.addedDate }
            : ing
        )
      )
      toast.success('재료가 수정되었습니다')
      setEditingIngredient(null)
    } else {
      const newIngredient: Ingredient = {
        ...ingredientData,
        id: Date.now().toString(),
        addedDate: new Date().toISOString(),
      }
      setIngredients((current) => [...(current || []), newIngredient])
      toast.success('재료가 추가되었습니다')
    }
  }

  const handleDeleteIngredient = (id: string) => {
    setIngredients((current) => (current || []).filter(ing => ing.id !== id))
    toast.success('재료가 삭제되었습니다')
  }

  const handleCompleteIngredient = (id: string) => {
    setIngredients((current) => (current || []).filter(ing => ing.id !== id))
    toast.success('재료 사용 완료!')
  }

  const handleEditIngredient = (ingredient: Ingredient) => {
    setEditingIngredient(ingredient)
    setDialogOpen(true)
  }

  const handleOpenDialog = () => {
    setEditingIngredient(null)
    setDialogOpen(true)
  }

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
        {expiringIngredients.length > 0 && (
          <Card
            className="bg-destructive/10 border-destructive/30 p-4 cursor-pointer hover:bg-destructive/15 transition-colors"
            onClick={() => {}}
          >
            <div className="flex items-start gap-3">
              <Warning size={24} weight="fill" className="text-destructive flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-destructive mb-1">유통기한 임박 재료 {expiringIngredients.length}개!</h3>
                <p className="text-sm text-destructive/80">
                  {expiringIngredients.map(ing => ing.name).join(', ')}
                </p>
              </div>
            </div>
          </Card>
        )}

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
            <Button size="sm" variant="outline" className="gap-2" onClick={handleOpenDialog}>
              <Plus size={16} />
              추가
            </Button>
          </div>

          {filteredIngredients.length === 0 ? (
            <Card className="p-6 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                  <Fire size={32} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-base font-medium text-foreground mb-1">
                    {activeCategory === 'all' ? '아직 등록된 재료가 없어요' : '이 보관 방법의 재료가 없어요'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    재료를 스캔하거나 직접 추가해보세요
                  </p>
                </div>
                <Button className="gap-2 mt-2" onClick={handleOpenDialog}>
                  <Plus size={18} />
                  재료 추가하기
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredIngredients.map((ingredient) => (
                <IngredientCard
                  key={ingredient.id}
                  ingredient={ingredient}
                  onDelete={() => handleDeleteIngredient(ingredient.id)}
                  onComplete={() => handleCompleteIngredient(ingredient.id)}
                  onClick={() => handleEditIngredient(ingredient)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <button className="fixed bottom-20 right-4 w-16 h-16 rounded-full bg-accent text-accent-foreground shadow-lg flex items-center justify-center font-semibold text-sm hover:shadow-xl transition-shadow">
        파먹기<br/>시작!
      </button>

      <AddIngredientDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSaveIngredient}
        editingIngredient={editingIngredient}
      />
    </div>
  )
}
