"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { FileText, User, Building2, Calendar, CreditCard, DollarSign, MapPin, X } from "lucide-react"
import { useApp } from "@/contexts/AppContext"

interface ContractDetailsDialogProps {
  contract: any
  onClose: () => void
}

export function ContractDetailsDialog({ contract, onClose }: ContractDetailsDialogProps) {
  const { properties, clients, currency } = useApp()

  const currencySymbols = {
    SAR: "ر.س",
    USD: "$",
    EUR: "€",
    AED: "د.إ",
  }

  const getPropertyName = (propertyId: number) => {
    const property = properties.find((p) => p.id === propertyId)
    return property ? property.name : "عقار غير موجود"
  }

  const getPropertyLocation = (propertyId: number) => {
    const property = properties.find((p) => p.id === propertyId)
    return property ? property.location : "موقع غير محدد"
  }

  const getClientName = (clientId: number) => {
    const client = clients.find((c) => c.id === clientId)
    return client ? client.name : "عميل غير موجود"
  }

  const getClientInfo = (clientId: number) => {
    const client = clients.find((c) => c.id === clientId)
    return client ? { phone: client.phone, email: client.email, nationality: client.nationality } : null
  }

  const getPaymentScheduleLabel = (schedule: string) => {
    switch (schedule) {
      case "monthly":
        return "شهري"
      case "quarterly":
        return "ربع سنوي"
      case "semi_annual":
        return "نصف سنوي"
      case "annually":
        return "سنوي"
      default:
        return schedule
    }
  }

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case "cash":
        return "نقدي"
      case "cheque":
        return "شيك"
      case "bank_transfer":
        return "حوالة بنكية"
      case "card":
        return "بطاقة ائتمان"
      default:
        return method
    }
  }

  const clientInfo = getClientInfo(contract.clientId)

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto p-4">
        <DialogHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-4 w-4 text-primary" />
              تفاصيل العقد
            </DialogTitle>
            <DialogDescription className="text-sm">عرض جميع تفاصيل العقد ومعلومات العقار والعميل</DialogDescription>
          </div>
          <Button onClick={onClose} size="sm" variant="outline">
            <X className="h-4 w-4 mr-1" />
            إنهاء
          </Button>
        </DialogHeader>

        <div className="space-y-4">
          {/* معلومات العقار والعميل */}
          <div className="grid gap-3 md:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Building2 className="h-4 w-4 text-primary" />
                  معلومات العقار
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                <div>
                  <p className="font-medium text-sm text-foreground">{getPropertyName(contract.propertyId)}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {getPropertyLocation(contract.propertyId)}
                  </div>
                </div>
                {contract.unitNumber && (
                  <div>
                    <p className="text-xs text-muted-foreground">رقم الوحدة</p>
                    <p className="font-medium text-sm">{contract.unitNumber}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-primary" />
                  معلومات العميل
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                <div>
                  <p className="font-medium text-sm text-foreground">{getClientName(contract.clientId)}</p>
                  {clientInfo && (
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <p>{clientInfo.phone}</p>
                      <p>{clientInfo.email}</p>
                      <p>{clientInfo.nationality}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator className="my-3" />

          {/* تفاصيل العقد */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-primary" />
                تفاصيل العقد
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">تاريخ البداية</p>
                  <p className="font-medium text-sm">{contract.startDate}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">تاريخ النهاية</p>
                  <p className="font-medium text-sm">{contract.endDate}</p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">الإيجار الشهري</p>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3 text-primary" />
                    <span className="font-medium text-sm">
                      {contract.monthlyRent.toLocaleString()}{" "}
                      {currencySymbols[currency as keyof typeof currencySymbols]}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">جدولة الدفع</p>
                  <Badge className="bg-primary/10 text-primary text-xs">
                    {getPaymentScheduleLabel(contract.paymentSchedule)}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* معلومات الدفع */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <CreditCard className="h-4 w-4 text-primary" />
                معلومات الدفع
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">طريقة الدفع</p>
                  <p className="font-medium text-sm">{getPaymentMethodLabel(contract.paymentMethod)}</p>
                </div>
                {contract.numberOfPayments && (
                  <div>
                    <p className="text-xs text-muted-foreground">عدد الدفعات</p>
                    <p className="font-medium text-sm">{contract.numberOfPayments} دفعة</p>
                  </div>
                )}
              </div>

              {contract.checkDates && contract.paymentMethod === "cheque" && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">تواريخ الشيكات</p>
                  <div className="p-2 bg-muted rounded-md">
                    <p className="text-xs">{contract.checkDates}</p>
                  </div>
                </div>
              )}

              {contract.paymentDates && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">تواريخ الدفعات المتوقعة</p>
                  <div className="p-2 bg-muted rounded-md max-h-20 overflow-y-auto">
                    <p className="text-xs">{contract.paymentDates}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
