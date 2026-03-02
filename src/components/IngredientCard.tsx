import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Ingredient, CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/types"
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion"
import { Trash, Check } from "@phosphor-icons/react"
import { differenceInDays, format, isPast } from "date-fns"

interface IngredientCardProps {
  ingredient: Ingredient
  onDelete: () => void
  onComplete: () => void
  onClick: () => void
}

export function IngredientCard({ ingredient, onDelete, onComplete, onClick }: IngredientCardProps) {
  const x = useMotionValue(0)
  const actionOpacity = useTransform(x, [-120, -24, 0, 24, 120], [1, 0, 0, 0, 1])

  const expiryDate = new Date(ingredient.expiryDate)
  const daysUntilExpiry = differenceInDays(expiryDate, new Date())
  const isExpired = isPast(expiryDate) && daysUntilExpiry < 0

  const getExpiryStatus = () => {
    if (isExpired) {
      return {
        color: 'bg-destructive',
        label: '만료!',
        showLabel: true,
      }
    } else if (daysUntilExpiry <= 3) {
      return {
        color: 'bg-warning',
        label: `D-${daysUntilExpiry}`,
        showLabel: true,
      }
    } else {
      return {
        color: 'bg-success',
        label: '',
        showLabel: false,
      }
    }
  }

  const status = getExpiryStatus()

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 100
    if (info.offset.x > threshold) {
      onComplete()
    } else if (info.offset.x < -threshold) {
      onDelete()
    }
  }

  return (
    <div className="relative overflow-hidden rounded-lg">
      <motion.div className="absolute inset-0 flex items-center pointer-events-none" style={{ opacity: actionOpacity }}>
        <div className="w-1/2 h-full flex items-center justify-start pl-6 bg-success text-success-foreground">
          <Check size={24} weight="bold" />
          <span className="ml-2 font-semibold">사용 완료</span>
        </div>
        <div className="w-1/2 h-full flex items-center justify-end pr-6 bg-destructive text-destructive-foreground">
          <span className="mr-2 font-semibold">삭제</span>
          <Trash size={24} weight="bold" />
        </div>
      </motion.div>

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        style={{ x }}
        className="relative cursor-pointer"
      >
        <Card
          onClick={onClick}
          className="p-4 bg-card hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3">
            <div className="text-3xl flex-shrink-0">
              {CATEGORY_ICONS[ingredient.category]}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-foreground truncate">
                  {ingredient.name}
                </h3>
                {ingredient.quantity && (
                  <span className="text-sm text-muted-foreground flex-shrink-0">
                    {ingredient.quantity}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{CATEGORY_LABELS[ingredient.category]}</span>
                <span>•</span>
                <span>{format(expiryDate, 'yy.MM.dd')}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={(event) => {
                  event.stopPropagation()
                  onDelete()
                }}
                aria-label="재료 삭제"
              >
                <Trash size={16} className="text-muted-foreground" />
              </Button>
              <div className={`w-3 h-3 rounded-full ${status.color}`} />
              {status.showLabel && (
                <span className={`text-sm font-semibold ${
                  isExpired ? 'text-destructive' : 'text-warning-foreground'
                }`}>
                  {status.label}
                </span>
              )}
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
