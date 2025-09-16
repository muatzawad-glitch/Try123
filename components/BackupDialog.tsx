"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useApp } from "@/contexts/AppContext"

interface BackupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BackupDialog({ open, onOpenChange }: BackupDialogProps) {
  const { properties, clients, contracts, payments, maintenanceRequests } = useApp()

  const createBackup = () => {
    const backupData = {
      properties,
      clients,
      contracts,
      payments,
      maintenanceRequests,
      timestamp: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `backup-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>إنشاء نسخة احتياطية</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">سيتم إنشاء نسخة احتياطية من جميع البيانات</p>

          <div className="flex gap-2">
            <Button onClick={createBackup}>إنشاء النسخة الاحتياطية</Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
