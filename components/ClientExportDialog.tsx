"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useApp } from "@/contexts/AppContext"

interface ClientExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ClientExportDialog({ open, onOpenChange }: ClientExportDialogProps) {
  const { clients } = useApp()

  const exportToCSV = () => {
    const headers = ["الاسم", "الهاتف", "البريد الإلكتروني", "رقم الهوية", "الجنسية", "العنوان", "النوع"]
    const csvContent = [
      headers.join(","),
      ...clients.map((client) =>
        [
          client.name,
          client.phone,
          client.email,
          client.idNumber,
          client.nationality,
          client.address,
          client.type === "tenant" ? "مستأجر" : "مالك",
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "clients.csv"
    link.click()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>تصدير بيانات العملاء</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">سيتم تصدير {clients.length} عميل إلى ملف CSV</p>

          <div className="flex gap-2">
            <Button onClick={exportToCSV}>تصدير CSV</Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
