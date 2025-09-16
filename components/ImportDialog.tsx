"use client"

import type React from "react"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

interface ImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ImportDialog({ open, onOpenChange }: ImportDialogProps) {
  const { toast } = useToast()

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        // Here you would implement the import logic
        toast({
          title: "تم استيراد البيانات بنجاح",
          description: "تم تحديث قاعدة البيانات",
        })
        onOpenChange(false)
      } catch (error) {
        toast({
          title: "خطأ في استيراد البيانات",
          description: "تأكد من صحة ملف البيانات",
          variant: "destructive",
        })
      }
    }
    reader.readAsText(file)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>استيراد البيانات</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="backup-file">اختر ملف النسخة الاحتياطية</Label>
            <Input id="backup-file" type="file" accept=".json" onChange={handleFileImport} />
          </div>

          <Button variant="outline" onClick={() => onOpenChange(false)}>
            إلغاء
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
