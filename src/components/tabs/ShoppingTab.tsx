import { useEffect, useMemo, useState } from "react"
import { useKV } from "@github/spark/hooks"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Plus, ShoppingBag } from "@phosphor-icons/react"
import { AddIngredientDialog } from "@/components/AddIngredientDialog"
import { Ingredient } from "@/lib/types"
import { toast } from "sonner"
import { motion } from "framer-motion"

interface ShoppingItem {
  id: string
  name: string
  checked: boolean
}

export function ShoppingTab() {
  const [inputValue, setInputValue] = useState('')
  const [rawShoppingItems, setRawShoppingItems] = useKV<string[]>("shopping-items", [])
  const [shoppingItems, setShoppingItems] = useKV<ShoppingItem[]>("shopping-items-v2", [])
  const [ingredients, setIngredients] = useKV<Ingredient[]>('ingredients', [])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [pendingNames, setPendingNames] = useState<string[]>([])

  useEffect(() => {
    if ((rawShoppingItems || []).length === 0) return

    setShoppingItems((current) => {
      const existing = current || []
      const existingNames = new Set(existing.map((item) => item.name))
      const migrated = (rawShoppingItems || [])
        .filter((name) => !existingNames.has(name))
        .map((name) => ({ id: `${Date.now()}-${name}-${Math.random().toString(36).slice(2, 8)}`, name, checked: false }))

      return [...existing, ...migrated]
    })

    setRawShoppingItems([])
  }, [rawShoppingItems, setRawShoppingItems, setShoppingItems])

  const checkedCount = useMemo(() => (shoppingItems || []).filter((item) => item.checked).length, [shoppingItems])

  const addShoppingItem = () => {
    const name = inputValue.trim()
    if (!name) return

    setShoppingItems((current) => {
      const exists = (current || []).some((item) => item.name === name)
      if (exists) return current || []
      return [...(current || []), { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name, checked: false }]
    })
    setInputValue('')
  }

  const toggleItem = (id: string) => {
    setShoppingItems((current) => (current || []).map((item) => item.id === id ? { ...item, checked: !item.checked } : item))
  }

  const deleteItem = (id: string) => {
    setShoppingItems((current) => (current || []).filter((item) => item.id !== id))
  }

  const startPurchaseComplete = () => {
    const checked = (shoppingItems || []).filter((item) => item.checked)
    if (checked.length === 0) {
      toast.error('구매 완료할 항목을 먼저 체크해주세요')
      return
    }
    setConfirmOpen(true)
  }

  const beginAddToFridgeFlow = () => {
    const names = (shoppingItems || []).filter((item) => item.checked).map((item) => item.name)
    setPendingNames(names)
    setConfirmOpen(false)
    setAddDialogOpen(true)
  }

  const handleSaveIngredient = (ingredientData: Omit<Ingredient, 'id' | 'addedDate'>) => {
    setIngredients((current) => [
      ...(current || []),
      {
        ...ingredientData,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        addedDate: new Date().toISOString(),
      },
    ])

    const currentName = pendingNames[0]
    setShoppingItems((current) => (current || []).filter((item) => item.name !== currentName))

    const rest = pendingNames.slice(1)
    setPendingNames(rest)

    if (rest.length > 0) {
      setTimeout(() => setAddDialogOpen(true), 0)
    } else {
      toast.success('체크한 장보기 항목을 냉장고 재료로 추가했습니다')
    }
  }

  return (
    <div className="pb-24 px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">장보기 목록</h1>
        <p className="text-sm text-muted-foreground mt-1">
          필요한 재료를 체크리스트로 관리하세요
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="예: 양파, 계란, 대파"
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addShoppingItem()
              }
            }}
          />
          <Button className="gap-2" onClick={addShoppingItem}>
            <Plus size={18} />
            추가
          </Button>
        </div>

        {(shoppingItems || []).length === 0 ? (
          <Card className="p-6 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                <ShoppingBag size={32} className="text-muted-foreground" />
              </div>
              <div>
                <p className="text-base font-medium text-foreground mb-1">🛒 장보기 목록이 비어있어요</p>
                <p className="text-sm text-muted-foreground">필요한 재료를 추가해보세요</p>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="p-4">
            <div className="space-y-3">
              {(shoppingItems || []).map((item) => (
                <motion.div
                  key={item.id}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -90 || info.offset.x > 90) {
                      deleteItem(item.id)
                    }
                  }}
                  className="flex items-center gap-3 rounded-md border p-3"
                >
                  <Checkbox
                    id={`item-${item.id}`}
                    checked={item.checked}
                    onCheckedChange={() => toggleItem(item.id)}
                  />
                  <label
                    htmlFor={`item-${item.id}`}
                    className={`flex-1 text-sm cursor-pointer ${item.checked ? 'line-through text-muted-foreground' : 'text-foreground'}`}
                  >
                    {item.name}
                  </label>
                  <Button size="sm" variant="ghost" onClick={() => deleteItem(item.id)}>삭제</Button>
                </motion.div>
              ))}
            </div>
          </Card>
        )}

        <Button className="w-full h-12" onClick={startPurchaseComplete}>
          장보기 구매 완료 ({checkedCount}개 선택)
        </Button>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>체크 항목을 냉장고 재료로 추가할까요?</AlertDialogTitle>
            <AlertDialogDescription>
              예를 누르면 선택 항목을 하나씩 재료 추가 모달에서 카테고리/보관방법/유통기한을 입력합니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>아니요</AlertDialogCancel>
            <AlertDialogAction onClick={beginAddToFridgeFlow}>예</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AddIngredientDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onSave={handleSaveIngredient}
        initialName={pendingNames[0]}
      />
    </div>
  )
}
