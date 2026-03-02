import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useKV } from "@github/spark/hooks"
import { Toaster } from "@/components/ui/sonner"
import { BottomNav } from "@/components/BottomNav"
import { HomeTab } from "@/components/tabs/HomeTab"
import { ScanTab } from "@/components/tabs/ScanTab"
import { RecipeTab } from "@/components/tabs/RecipeTab"
import { ShoppingTab } from "@/components/tabs/ShoppingTab"
import { MyTab } from "@/components/tabs/MyTab"
import { applyThemeMode } from "@/lib/theme"

type Tab = 'home' | 'scan' | 'recipe' | 'shopping' | 'my'
const BUILD_ID = typeof __APP_BUILD_ID__ === 'string' ? __APP_BUILD_ID__ : 'unknown'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home')
  const [darkMode] = useKV<boolean>('dark-mode', false)
  const [instantDarkMode, setInstantDarkMode] = useState<boolean | null>(null)

  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<Tab>
      if (customEvent.detail) {
        setActiveTab(customEvent.detail)
      }
    }

    const themeHandler = (event: Event) => {
      const customEvent = event as CustomEvent<boolean>
      setInstantDarkMode(customEvent.detail)
    }

    window.addEventListener('navigate-tab', handler)
    window.addEventListener('theme-change', themeHandler)
    return () => {
      window.removeEventListener('navigate-tab', handler)
      window.removeEventListener('theme-change', themeHandler)
    }
  }, [])

  useEffect(() => {
    if (instantDarkMode !== null && (darkMode || false) === instantDarkMode) {
      setInstantDarkMode(null)
    }
  }, [darkMode, instantDarkMode])

  useEffect(() => {
    const isDark = instantDarkMode ?? (darkMode || false)
    applyThemeMode(isDark)
  }, [darkMode, instantDarkMode])

  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeTab />
      case 'scan':
        return <ScanTab />
      case 'recipe':
        return <RecipeTab />
      case 'shopping':
        return <ShoppingTab />
      case 'my':
        return <MyTab />
      default:
        return <HomeTab />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-0 left-0 right-0 z-[9999] bg-destructive text-destructive-foreground text-center text-xs font-bold py-1 pointer-events-none">
        DEBUG BUILD: {BUILD_ID}
      </div>
      <div className="fixed bottom-20 left-2 z-[9999] rounded-md bg-black/80 px-2 py-1 text-[10px] font-semibold text-white pointer-events-none">
        {BUILD_ID}
      </div>
      <main className="max-w-screen-lg mx-auto pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      <Toaster />
    </div>
  )
}

export default App