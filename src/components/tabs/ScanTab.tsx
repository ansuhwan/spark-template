import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Camera, Upload, Sparkle } from "@phosphor-icons/react"

export function ScanTab() {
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
          <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center">
            <Camera size={40} className="text-accent" />
          </div>
          <div className="text-center">
            <p className="font-medium text-foreground mb-1">카메라로 촬영하기</p>
            <p className="text-sm text-muted-foreground">
              냉장고 안의 재료를 촬영해주세요
            </p>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Button className="h-14 gap-2">
            <Camera size={20} />
            촬영하기
          </Button>
          <Button variant="outline" className="h-14 gap-2">
            <Upload size={20} />
            사진 업로드
          </Button>
        </div>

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
    </div>
  )
}
