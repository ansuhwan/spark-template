import { useState } from "react"
import { Toaster } from "@/components/ui/sonner"
import { BottomNav } from "@/components/BottomNav"
import { HomeTab } from "@/components/tabs/HomeTab"
import { ScanTab } from "@/components/tabs/ScanTab"
import { RecipeTab } from "@/components/tabs/RecipeTab"
import { ShoppingTab } from "@/components/tabs/ShoppingTab"
import { MyTab } from "@/components/tabs/MyTab"

type Tab = 'home' | 'scan' | 'recipe' | 'shopping' | 'my'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home')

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
      <main className="max-w-screen-lg mx-auto">
        {renderTab()}
      </main>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      <Toaster />
    </div>
  )
}

export default App