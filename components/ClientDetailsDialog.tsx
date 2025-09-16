"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import type { Client } from "@/contexts/AppContext"

interface ClientDetailsDialogProps {
  client: Client | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ClientDetailsDialog({ client, open, onOpenChange }: ClientDetailsDialogProps) {
  if (!client) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>تفاصيل العميل</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h4 className="font-medium">الاسم</h4>
            <p className="text-sm text-muted-foreground">{client.name}</p>
          </div>

          <div>
            <h4 className="font-medium">رقم الهاتف</h4>
            <p className="text-sm text-muted-foreground">{client.phone}</p>
          </div>

          <div>
            <h4 className="font-medium">البريد الإلكتروني</h4>
            <p className="text-sm text-muted-foreground">{client.email}</p>
          </div>

          <div>
            <h4 className="font-medium">رقم الهوية</h4>
            <p className="text-sm text-muted-foreground">{client.idNumber}</p>
          </div>

          <div>
            <h4 className="font-medium">الجنسية</h4>
            <p className="text-sm text-muted-foreground">{client.nationality}</p>
          </div>

          <div>
            <h4 className="font-medium">العنوان</h4>
            <p className="text-sm text-muted-foreground">{client.address}</p>
          </div>

          <div>
            <h4 className="font-medium">النوع</h4>
            <Badge variant={client.type === "tenant" ? "default" : "secondary"}>
              {client.type === "tenant" ? "مستأجر" : "مالك"}
            </Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
