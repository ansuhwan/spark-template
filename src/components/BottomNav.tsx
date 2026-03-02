import { CookingPot, Camera, ChefHat, ShoppingCart, User } from "@phosphor-icons/react"

type Tab = 'home' | 'scan' | 'recipe' | 'shopping' | 'my'

interface BottomNavProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: 'home' as Tab, label: '홈', icon: CookingPot },
    { id: 'scan' as Tab, label: '스캔', icon: Camera },
    { id: 'recipe' as Tab, label: '레시피', icon: ChefHat },
    { id: 'shopping' as Tab, label: '장보기', icon: ShoppingCart },
    { id: 'my' as Tab, label: 'MY', icon: User },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-background border-t border-border z-50">
      <div className="h-full flex items-center justify-around max-w-screen-lg mx-auto">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors"
            >
              <Icon
                size={24}
                weight={isActive ? 'fill' : 'regular'}
                className={isActive ? 'text-accent' : 'text-muted-foreground'}
              />
              <span
                className={`text-xs ${
                  isActive ? 'text-accent font-semibold' : 'text-muted-foreground font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
