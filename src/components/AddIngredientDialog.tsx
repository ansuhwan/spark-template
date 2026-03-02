import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarBlank, Snowflake, Thermometer, House } from "@phosphor-icons/react"
import { format, addDays } from "date-fns"
import { ko } from "date-fns/locale"
import {
  Category,
  StorageMethod,
  CATEGORY_LABELS,
  DEFAULT_EXPIRY_DAYS,
  STORAGE_LABELS,
  COMMON_INGREDIENTS,
  Ingredient,
} from "@/lib/types"

interface AddIngredientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (ingredient: Omit<Ingredient, 'id' | 'addedDate'>) => void
  onDelete?: () => void
  editingIngredient?: Ingredient | null
  initialName?: string
}

export function AddIngredientDialog({
  open,
  onOpenChange,
  onSave,
  onDelete,
  editingIngredient,
  initialName,
}: AddIngredientDialogProps) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<Category>('vegetable')
  const [quantity, setQuantity] = useState('')
  const [storageMethod, setStorageMethod] = useState<StorageMethod>('fridge')
  const [expiryDate, setExpiryDate] = useState<Date>()
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [filteredIngredients, setFilteredIngredients] = useState<string[]>([])

  useEffect(() => {
    if (editingIngredient) {
      setName(editingIngredient.name)
      setCategory(editingIngredient.category)
      setQuantity(editingIngredient.quantity || '')
      setStorageMethod(editingIngredient.storageMethod)
      setExpiryDate(new Date(editingIngredient.expiryDate))
    } else {
      resetForm()
      if (initialName) {
        setName(initialName)
      }
    }
  }, [editingIngredient, open, initialName])

  useEffect(() => {
    if (!expiryDate && category) {
      const defaultDays = DEFAULT_EXPIRY_DAYS[category]
      setExpiryDate(addDays(new Date(), defaultDays))
    }
  }, [category, expiryDate])

  const resetForm = () => {
    setName('')
    setCategory('vegetable')
    setQuantity('')
    setStorageMethod('fridge')
    setExpiryDate(addDays(new Date(), DEFAULT_EXPIRY_DAYS.vegetable))
  }

  const handleNameChange = (value: string) => {
    setName(value)
    if (value.length > 0) {
      const filtered = COMMON_INGREDIENTS.filter(ingredient =>
        ingredient.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5)
      setFilteredIngredients(filtered)
      setShowSuggestions(true)
    } else {
      setShowSuggestions(false)
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setName(suggestion)
    setShowSuggestions(false)
  }

  const handleSubmit = () => {
    if (!name || !expiryDate) return

    onSave({
      name,
      category,
      quantity: quantity || undefined,
      storageMethod,
      expiryDate: expiryDate.toISOString(),
    })

    resetForm()
    onOpenChange(false)
  }

  const storageOptions = [
    { value: 'fridge' as const, label: STORAGE_LABELS.fridge, icon: Snowflake },
    { value: 'freezer' as const, label: STORAGE_LABELS.freezer, icon: Thermometer },
    { value: 'room' as const, label: STORAGE_LABELS.room, icon: House },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {editingIngredient ? '재료 수정' : '재료 추가'}
          </DialogTitle>
          <DialogDescription>
            냉장고에 있는 재료를 등록해보세요
          </DialogDescription>
          {editingIngredient && (
            <p className="text-xs font-medium text-accent">수정 모드: 기존 재료를 편집 중입니다</p>
          )}
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">
              재료명 <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Input
                id="name"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                onFocus={() => name && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="예: 계란, 양파, 닭가슴살"
              />
              {showSuggestions && filteredIngredients.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-md shadow-lg z-50 max-h-48 overflow-y-auto">
                  {filteredIngredients.map((ingredient) => (
                    <button
                      key={ingredient}
                      type="button"
                      onClick={() => handleSuggestionClick(ingredient)}
                      className="w-full text-left px-3 py-2 hover:bg-accent text-sm transition-colors"
                    >
                      {ingredient}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="category">
              카테고리 <span className="text-destructive">*</span>
            </Label>
            <Select value={category} onValueChange={(value) => setCategory(value as Category)}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="quantity">수량 (선택)</Label>
            <Input
              id="quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="예: 3개, 200g, 1팩"
            />
          </div>

          <div className="grid gap-2">
            <Label>
              보관 방법 <span className="text-destructive">*</span>
            </Label>
            <div className="flex gap-2">
              {storageOptions.map(({ value, label, icon: Icon }) => (
                <Button
                  key={value}
                  type="button"
                  variant={storageMethod === value ? 'default' : 'outline'}
                  className="flex-1 gap-2"
                  onClick={() => setStorageMethod(value)}
                >
                  <Icon size={18} />
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>유통기한 (선택)</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="justify-start text-left font-normal">
                  <CalendarBlank size={18} className="mr-2" />
                  {expiryDate ? format(expiryDate, 'PPP', { locale: ko }) : '날짜 선택'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={expiryDate}
                  onSelect={setExpiryDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <p className="text-xs text-muted-foreground">
              미입력 시 카테고리별 기본값이 설정됩니다
            </p>
          </div>
        </div>

        <DialogFooter>
          {editingIngredient && onDelete && (
            <Button
              variant="destructive"
              className="sm:mr-auto"
              onClick={() => {
                onDelete()
                onOpenChange(false)
              }}
            >
              삭제
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button onClick={handleSubmit} disabled={!name || !expiryDate}>
            {editingIngredient ? '수정' : '추가'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
