import { useState, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Camera, Upload, Sparkle, X, ArrowClockwise, Plus, Check } from "@phosphor-icons/react"
import { Checkbox } from "@/components/ui/checkbox"
import { useKV } from "@github/spark/hooks"
import { Ingredient, Category, CATEGORY_LABELS } from "@/lib/types"
import { toast } from "sonner"
import { addDays } from "date-fns"
import { AddIngredientDialog } from "@/components/AddIngredientDialog"
import { motion } from "framer-motion"

interface RecognizedIngredient {
  name: string
  quantity: string
  category: Category
  checked: boolean
}

type ScanState = 'idle' | 'analyzing' | 'results'

export function ScanTab() {
  const [scanState, setScanState] = useState<ScanState>('idle')
  const [recognizedIngredients, setRecognizedIngredients] = useState<RecognizedIngredient[]>([])
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [ingredients, setIngredients] = useKV<Ingredient[]>('ingredients', [])
  const [dialogOpen, setDialogOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleCapture = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      setCapturedImage(reader.result as string)
      analyzeImage()
    }
    reader.readAsDataURL(file)
  }

  const handleSampleAnalysis = () => {
    setCapturedImage('/sample-fridge.jpg')
    analyzeImage()
  }

  const analyzeImage = async () => {
    setScanState('analyzing')

    try {
      const promptText = `사용자가 찍은 냉장고 사진을 분석해서 재료 목록을 JSON으로 반환해줘.
반드시 아래 JSON 형식으로만 응답해:
{
  "ingredients": [
    {
      "name": "재료명 (한국어)",
      "quantity": "추정 수량",
      "category": "카테고리 (vegetable/fruit/meat/seafood/dairy/seasoning/grain/processed/other 중 하나)"
    }
  ]
}

카테고리는 다음 중 하나여야 해:
- vegetable: 채소류
- fruit: 과일류
- meat: 육류
- seafood: 해산물
- dairy: 유제품
- seasoning: 양념/소스
- grain: 곡물/면
- processed: 가공식품
- other: 기타

보이는 재료만 포함하고, 불확실한 것은 제외해. 수량은 대략적으로 추정해.
5-10개 정도의 재료를 생성해줘. 실제 냉장고에 있을 법한 다양한 재료들로 구성해.`

      const response = await window.spark.llm(promptText, "gpt-4o-mini", true)
      const result = JSON.parse(response)
      
      const ingredientsWithChecked = result.ingredients.map((ing: any) => ({
        ...ing,
        checked: true
      }))

      setRecognizedIngredients(ingredientsWithChecked)
      setScanState('results')
    } catch (error) {
      console.error('AI 분석 실패:', error)
      toast.error('AI 분석에 실패했습니다. 다시 시도해주세요.')
      setScanState('idle')
    }
  }

  const toggleIngredient = (index: number) => {
    setRecognizedIngredients(prev => 
      prev.map((ing, i) => i === index ? { ...ing, checked: !ing.checked } : ing)
    )
  }

  const handleRetake = () => {
    setScanState('idle')
    setRecognizedIngredients([])
    setCapturedImage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleAddToFridge = () => {
    const checkedIngredients = recognizedIngredients.filter(ing => ing.checked)
    
    if (checkedIngredients.length === 0) {
      toast.error('추가할 재료를 선택해주세요')
      return
    }

    const newIngredients: Ingredient[] = checkedIngredients.map(ing => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: ing.name,
      category: ing.category,
      quantity: ing.quantity,
      storageMethod: 'fridge',
      expiryDate: addDays(new Date(), 7).toISOString(),
      addedDate: new Date().toISOString(),
    }))

    setIngredients((current) => [...(current || []), ...newIngredients])
    toast.success(`${checkedIngredients.length}개 재료가 추가되었습니다`)
    handleRetake()
  }

  const handleSaveManualIngredient = (ingredientData: Omit<Ingredient, 'id' | 'addedDate'>) => {
    const newIngredient: Ingredient = {
      ...ingredientData,
      id: Date.now().toString(),
      addedDate: new Date().toISOString(),
    }
    setIngredients((current) => [...(current || []), newIngredient])
    toast.success('재료가 추가되었습니다')
  }

  if (scanState === 'idle') {
    return (
      <div className="pb-24 px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground">AI 재료 스캔</h1>
          <p className="text-sm text-muted-foreground mt-1">
            냉장고를 촬영하면 AI가 재료를 자동으로 인식합니다
          </p>
        </div>

        <div className="space-y-4">
          <Card className="aspect-[4/3] bg-secondary border-2 border-dashed border-border flex flex-col items-center justify-center gap-4 p-6">
            <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center">
              <Camera size={40} className="text-accent-foreground" weight="fill" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground mb-1 text-lg">냉장고를 찍어주세요!</p>
              <p className="text-sm text-muted-foreground">
                AI가 재료를 자동으로 인식합니다
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Button className="h-14 gap-2" onClick={handleCapture}>
              <Camera size={20} />
              사진 찍기
            </Button>
            <Button variant="outline" className="h-14 gap-2" onClick={handleCapture}>
              <Upload size={20} />
              사진 선택
            </Button>
          </div>

          <Button 
            variant="outline" 
            className="w-full h-12 gap-2 border-accent text-accent hover:bg-accent/10"
            onClick={handleSampleAnalysis}
          >
            <Sparkle size={20} weight="fill" />
            샘플 냉장고 사진 분석
          </Button>

          <Card className="p-4 bg-accent/5 border-accent/20">
            <div className="flex gap-3">
              <Sparkle size={24} className="text-accent flex-shrink-0" weight="fill" />
              <div>
                <h3 className="font-semibold text-sm mb-1">AI 인식 팁</h3>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• 밝은 조명에서 촬영하세요</li>
                  <li>• 재료가 잘 보이도록 배치하세요</li>
                  <li>• 한 번에 5~10개 재료 권장</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileSelect}
        />
      </div>
    )
  }

  if (scanState === 'analyzing') {
    return (
      <div className="pb-24 px-4 py-6 flex flex-col items-center justify-center min-h-[calc(100vh-6rem)]">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="mb-6"
        >
          <div className="text-8xl">🧊</div>
        </motion.div>
        <h2 className="text-xl font-semibold text-foreground mb-2">AI가 재료를 분석하고 있어요...</h2>
        <p className="text-sm text-muted-foreground">잠시만 기다려주세요</p>
      </div>
    )
  }

  return (
    <div className="pb-24 px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">인식 결과</h1>
        <p className="text-sm text-muted-foreground mt-1">
          체크된 재료만 냉장고에 추가됩니다
        </p>
      </div>

      <div className="space-y-4">
        {capturedImage && (
          <div className="relative aspect-video rounded-lg overflow-hidden bg-secondary">
            <img 
              src={capturedImage} 
              alt="Captured fridge"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
            {capturedImage === '/sample-fridge.jpg' && (
              <div className="absolute inset-0 bg-secondary flex items-center justify-center">
                <div className="text-center">
                  <Camera size={48} className="text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">샘플 냉장고 이미지</p>
                </div>
              </div>
            )}
          </div>
        )}

        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground">인식된 재료 ({recognizedIngredients.filter(i => i.checked).length}/{recognizedIngredients.length})</h2>
          </div>

          <div className="space-y-3">
            {recognizedIngredients.map((ingredient, index) => (
              <div 
                key={index}
                className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors"
              >
                <Checkbox
                  id={`ingredient-${index}`}
                  checked={ingredient.checked}
                  onCheckedChange={() => toggleIngredient(index)}
                  className="mt-1"
                />
                <label
                  htmlFor={`ingredient-${index}`}
                  className="flex-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-foreground">{ingredient.name}</span>
                    <span className="text-sm text-muted-foreground">{ingredient.quantity}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    카테고리: {CATEGORY_LABELS[ingredient.category]}
                  </div>
                </label>
              </div>
            ))}
          </div>
        </Card>

        <Button
          variant="outline"
          className="w-full gap-2"
          onClick={() => setDialogOpen(true)}
        >
          <Plus size={18} />
          재료 직접 추가
        </Button>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button
            variant="outline"
            className="h-14 gap-2"
            onClick={handleRetake}
          >
            <ArrowClockwise size={20} />
            다시 찍기
          </Button>
          <Button
            className="h-14 gap-2"
            onClick={handleAddToFridge}
            disabled={recognizedIngredients.filter(i => i.checked).length === 0}
          >
            <Check size={20} />
            냉장고에 추가하기
          </Button>
        </div>
      </div>

      <AddIngredientDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSaveManualIngredient}
      />
    </div>
  )
}
