"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Wrench, Calendar, Plus, ArrowUp, Shield, ArrowDown } from "lucide-react"
import { useApp } from "@/contexts/AppContext"
import { MaintenanceExportDialog } from "@/components/MaintenanceExportDialog"
import { BackupDialog } from "@/components/BackupDialog"
import { ImportDialog } from "@/components/ImportDialog"

export default function Maintenance() {
  const { maintenanceRequests, properties } = useApp()
  const [searchTerm, setSearchTerm] = useState("")
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [showBackupDialog, setShowBackupDialog] = useState(false)
  const [showImportDialog, setShowImportDialog] = useState(false)

  const getPropertyName = (propertyId: number) => {
    const property = properties.find((p) => p.id === propertyId)
    return property ? property.name : "عقار غير موجود"
  }

  const filteredRequests = maintenanceRequests.filter((request) => {
    const propertyName = getPropertyName(request.propertyId)
    return (
      propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-warning/10 text-warning border-warning/20">معلق</Badge>
      case "in_progress":
        return <Badge className="bg-primary/10 text-primary border-primary/20">قيد التنفيذ</Badge>
      case "completed":
        return <Badge className="bg-success/10 text-success border-success/20">مكتمل</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">عالية</Badge>
      case "medium":
        return <Badge className="bg-warning/10 text-warning border-warning/20">متوسطة</Badge>
      case "low":
        return <Badge className="bg-muted/10 text-muted-foreground border-muted/20">منخفضة</Badge>
      default:
        return <Badge>{priority}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">الصيانة</h1>
          <p className="text-muted-foreground">إدارة طلبات الصيانة</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowExportDialog(true)} variant="outline" className="h-8 text-xs px-2">
            <ArrowUp className="h-3 w-3 mr-1" />
            تصدير
          </Button>
          <Button onClick={() => setShowImportDialog(true)} variant="outline" className="h-8 text-xs px-2">
            <ArrowDown className="h-3 w-3 mr-1" />
            استيراد
          </Button>
          <Button onClick={() => setShowBackupDialog(true)} variant="outline" className="h-8 text-xs px-2">
            <Shield className="h-3 w-3 mr-1" />
            نسخ احتياطي
          </Button>
          <Button className="bg-gradient-primary shadow-elegant">
            <Plus className="h-4 w-4 mr-2" />
            طلب صيانة جديد
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card className="shadow-soft">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث في طلبات الصيانة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Maintenance Requests Grid */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {filteredRequests.map((request) => (
          <Card key={request.id} className="shadow-soft hover:shadow-elegant transition-shadow duration-300 group">
            <CardHeader className="pb-2 pt-3 px-4">
              <div className="flex items-start gap-2">
                <Wrench className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-sm group-hover:text-primary transition-colors leading-tight">
                    {getPropertyName(request.propertyId)}
                  </CardTitle>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <Calendar className="h-3 w-3" />
                    {request.requestDate}
                  </div>
                  <div className="flex gap-2 mt-2">
                    {getStatusBadge(request.status)}
                    {getPriorityBadge(request.priority)}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-2 px-4 pb-4">
              <div className="text-sm">
                <p className="text-muted-foreground text-xs">وصف المشكلة</p>
                <p className="font-medium text-success text-sm line-clamp-2">{request.description}</p>
              </div>

              <div className="flex gap-2 pt-3 border-t">
                <Button variant="outline" size="sm" className="px-3 text-sm h-9 bg-transparent flex-1">
                  عرض
                </Button>
                <Button variant="outline" size="sm" className="px-3 text-sm h-9 bg-transparent flex-1">
                  تعديل
                </Button>
                {request.status !== "completed" ? (
                  <Button size="sm" className="px-3 text-sm h-9 flex-1">
                    تحديث
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" className="px-3 text-sm h-9 bg-transparent flex-1" disabled>
                    مكتمل
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredRequests.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">لا توجد طلبات صيانة مطابقة للبحث</p>
        </div>
      )}

      {/* Export Dialog */}
      <MaintenanceExportDialog open={showExportDialog} onClose={() => setShowExportDialog(false)} />

      {/* Backup Dialog */}
      <BackupDialog open={showBackupDialog} onClose={() => setShowBackupDialog(false)} section="maintenance" />

      {/* Import Dialog */}
      <ImportDialog open={showImportDialog} onClose={() => setShowImportDialog(false)} section="maintenance" />
    </div>
  )
}
