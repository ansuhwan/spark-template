import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Warning, Fire, CheckCircle } from "@phosphor-icons/react"
import { useEffect, useState } from "react"
import { useKV } from "@github/spark/hooks"
import { CATEGORY_LABELS, Ingredient, StorageMethod } from "@/lib/types"
import { IngredientCard } from "@/components/IngredientCard"
import { AddIngredientDialog } from "@/components/AddIngredientDialog"
import { differenceInDays } from "date-fns"
import { toast } from "sonner"

export function HomeTab() {
  const [activeCategory, setActiveCategory] = useState<'all' | 'fridge' | 'freezer' | 'room'>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null)
  const [ingredients, setIngredients] = useKV<Ingredient[]>('ingredients', [])
  const [notificationEnabled] = useKV<boolean>('notification-enabled', false)
  const [expiryNotified, setExpiryNotified] = useKV<Record<string, string>>('expiry-notified', {})
  const [, setRecipePriorityIngredients] = useKV<string[]>('recipe-priority-ingredients', [])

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

  const expiredIngredients = (ingredients || []).filter(ingredient => {
    const daysUntilExpiry = differenceInDays(new Date(ingredient.expiryDate), new Date())
    return daysUntilExpiry < 0
  })

  useEffect(() => {
    if (!notificationEnabled || typeof Notification === 'undefined') return
    if (Notification.permission !== 'granted') return

    const now = new Date()
    if (now.getHours() !== 9) return

    const today = now.toISOString().split('T')[0]
    const nextNotified = { ...(expiryNotified || {}) }
    let hasChanges = false

    for (const ingredient of ingredients || []) {
      const daysUntilExpiry = differenceInDays(new Date(ingredient.expiryDate), new Date())
      let statusKey = ''
      let message = ''

      if (daysUntilExpiry === 3) {
        statusKey = `${ingredient.id}-d3`
        message = `🟡 ${ingredient.name} 3일 후 만료돼요. 오늘 파먹어볼까요?`
      } else if (daysUntilExpiry === 1) {
        statusKey = `${ingredient.id}-d1`
        message = `🟠 ${ingredient.name} 내일 만료! 레시피 추천받기 →`
      } else if (daysUntilExpiry === 0) {
        statusKey = `${ingredient.id}-d0`
        message = `🔴 ${ingredient.name} 오늘 만료입니다! 얼른 사용해주세요!`
      }

      if (!statusKey || nextNotified[statusKey] === today) continue

      new Notification('오늘냉털 유통기한 알림', { body: message })
      nextNotified[statusKey] = today
      hasChanges = true
    }

    if (hasChanges) {
      setExpiryNotified(nextNotified)
    }
  }, [ingredients, notificationEnabled, expiryNotified, setExpiryNotified])

  const navigateToRecipeWithPriority = (priorityNames: string[]) => {
    setRecipePriorityIngredients(priorityNames)
    window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'recipe' }))
  }

  const categoryCounts = (ingredients || []).reduce<Record<string, number>>((acc, ingredient) => {
    acc[ingredient.category] = (acc[ingredient.category] || 0) + 1
    return acc
  }, {})

  const nonZeroCategories = Object.entries(categoryCounts)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])

  const chartPalette = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']
  const donutGradient = (() => {
    const total = (ingredients || []).length
    if (total === 0 || nonZeroCategories.length === 0) {
      return 'conic-gradient(var(--secondary) 0deg 360deg)'
    }
    let start = 0
    const stops = nonZeroCategories.map(([, count], index) => {
      const angle = (count / total) * 360
      const end = start + angle
      const color = chartPalette[index % chartPalette.length]
      const section = `${color} ${start}deg ${end}deg`
      start = end
      return section
    })
    return `conic-gradient(${stops.join(', ')})`
  })()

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
        {expiringIngredients.length > 0 ? (
          <Card
            className="bg-destructive/10 border-destructive/30 p-4 cursor-pointer hover:bg-destructive/15 transition-colors"
            onClick={() => navigateToRecipeWithPriority(expiringIngredients.map((item) => item.name))}
          >
            <div className="flex items-start gap-3">
              <Warning size={24} weight="fill" className="text-destructive flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-destructive mb-1">🚨 유통기한 임박 재료 {expiringIngredients.length}개!</h3>
                <p className="text-sm text-destructive/80">
                  {expiringIngredients.map((ing) => {
                    const daysUntilExpiry = differenceInDays(new Date(ing.expiryDate), new Date())
                    return `${ing.name}(D-${Math.max(daysUntilExpiry, 0)})`
                  }).join(', ')}
                </p>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="bg-success/10 border-success/30 p-4">
            <div className="flex items-center gap-3">
              <CheckCircle size={22} weight="fill" className="text-success" />
              <div>
                <h3 className="font-semibold text-success">✅ 냉장고 상태 좋음!</h3>
                <p className="text-sm text-muted-foreground">3일 이내 만료 예정 재료가 없어요.</p>
              </div>
            </div>
          </Card>
        )}

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-foreground mb-3">냉장고 현황</h3>
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-full" style={{ backgroundImage: donutGradient }}>
              <div className="absolute inset-3 rounded-full bg-background flex items-center justify-center text-xs font-semibold">
                {(ingredients || []).length}
              </div>
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm text-muted-foreground">
                총 재료 {(ingredients || []).length}개 | 임박 {expiringIngredients.length}개 | 만료 {expiredIngredients.length}개
              </p>
              {nonZeroCategories.slice(0, 3).map(([category, count], index) => (
                <p key={category} className="text-xs text-muted-foreground">
                  <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ backgroundColor: chartPalette[index % chartPalette.length] }} />
                  {CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS]} {count}개
                </p>
              ))}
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
                    {activeCategory === 'all' ? '🧊 냉장고가 비어있어요! 재료를 추가해볼까요?' : '이 보관 방법의 재료가 없어요'}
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

      <button
        className="fixed bottom-20 right-4 w-16 h-16 rounded-full bg-accent text-accent-foreground shadow-lg flex items-center justify-center font-semibold text-sm hover:shadow-xl transition-shadow"
        onClick={() => window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'recipe' }))}
      >
        파먹기<br/>시작!
      </button>

      <AddIngredientDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSaveIngredient}
        onDelete={() => {
          if (editingIngredient) {
            handleDeleteIngredient(editingIngredient.id)
            setEditingIngredient(null)
          }
        }}
        editingIngredient={editingIngredient}
      />
    </div>
  )
}
