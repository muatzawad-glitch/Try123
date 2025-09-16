"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, FileSpreadsheet, AlertTriangle } from "lucide-react"
import { useApp } from "@/contexts/AppContext"
import { useToast } from "@/components/ui/use-toast"
import * as XLSX from "xlsx"

interface ImportDialogProps {
  open: boolean
  onClose: () => void
  section: string
}

export function ImportDialog({ open, onClose, section }: ImportDialogProps) {
  const { addProperty, addClient, addContract } = useApp()
  const { toast } = useToast()
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getSectionTitle = (section: string) => {
    switch (section) {
      case "properties":
        return "العقارات"
      case "clients":
        return "العملاء"
      case "contracts":
        return "العقود"
      case "payments":
        return "المدفوعات"
      case "maintenance":
        return "الصيانة"
      default:
        return "البيانات"
    }
  }

  const validateSectionData = (data: any[], fileName: string) => {
    const firstRow = data[0]
    if (!firstRow) return { isValid: false, detectedSection: "" }

    const columns = Object.keys(firstRow)
    const fileNameLower = fileName.toLowerCase()

    // Check for contracts data
    if (
      columns.some(
        (col) =>
          col.includes("قيمة الإيجار") ||
          col.includes("تاريخ البداية") ||
          col.includes("تاريخ النهاية") ||
          col.includes("monthlyRent") ||
          col.includes("startDate") ||
          col.includes("endDate") ||
          col.includes("عقد") ||
          col.includes("إيجار") ||
          col.includes("contract") ||
          col.includes("rent"),
      ) ||
      fileNameLower.includes("عقد") ||
      fileNameLower.includes("عق") ||
      fileNameLower.includes("contract") ||
      fileNameLower.includes("rent")
    ) {
      return { isValid: true, detectedSection: "contracts" }
    }
    // Check for clients data
    else if (
      columns.some(
        (col) =>
          col.includes("اسم العميل") ||
          col.includes("رقم الهاتف") ||
          col.includes("البريد الإلكتروني") ||
          col.includes("العنوان") ||
          col.includes("رقم الهوية") ||
          col.includes("الجنسية") ||
          col.includes("name") ||
          col.includes("phone") ||
          col.includes("email") ||
          col.includes("idNumber") ||
          col.includes("nationality") ||
          col.includes("address"),
      ) ||
      fileNameLower.includes("عميل") ||
      fileNameLower.includes("عملاء") ||
      fileNameLower.includes("client")
    ) {
      return { isValid: true, detectedSection: "clients" }
    }
    // Check for properties data
    else if (
      columns.some(
        (col) =>
          col.includes("اسم العقار") ||
          col.includes("الموقع") ||
          col.includes("النوع") ||
          col.includes("الطوابق") ||
          col.includes("إجمالي الوحدات") ||
          col.includes("name") ||
          col.includes("location") ||
          col.includes("type") ||
          col.includes("floors") ||
          col.includes("totalUnits"),
      ) ||
      fileNameLower.includes("عقار") ||
      fileNameLower.includes("عقا") ||
      fileNameLower.includes("عق") ||
      fileNameLower.includes("propert")
    ) {
      return { isValid: true, detectedSection: "properties" }
    }

    return { isValid: true, detectedSection: section }
  }

  const getSectionNameArabic = (sectionKey: string) => {
    const names = {
      properties: "العقارات",
      clients: "العملاء",
      contracts: "العقود",
      payments: "المدفوعات",
      maintenance: "الصيانة",
    }
    return names[sectionKey as keyof typeof names] || "غير معروف"
  }

  const processExcelFile = (file: File) => {
    setIsProcessing(true)
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: "array" })

        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet)

        // التحقق من صحة البيانات
        const validation = validateSectionData(jsonData, file.name)

        if (!validation.isValid) {
          toast({
            title: "خطأ في نوع البيانات",
            description: `هذا الملف يحتوي على بيانات ${getSectionNameArabic(validation.detectedSection)} وليس ${getSectionTitle(section)}. يرجى اختيار الملف الصحيح.`,
            variant: "destructive",
          })
          setIsProcessing(false)
          return
        }

        processImportData(jsonData)
      } catch (error) {
        console.error("Error processing Excel file:", error)
        toast({
          title: "خطأ في معالجة الملف",
          description: "تأكد من صحة تنسيق الملف",
          variant: "destructive",
        })
      } finally {
        setIsProcessing(false)
      }
    }

    reader.readAsArrayBuffer(file)
  }

  const processJsonFile = (file: File) => {
    setIsProcessing(true)
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const jsonData = JSON.parse(e.target?.result as string)

        if (jsonData.properties) {
          processImportData(jsonData.properties, "properties")
        }
        if (jsonData.clients) {
          processImportData(jsonData.clients, "clients")
        }
        if (jsonData.contracts) {
          processImportData(jsonData.contracts, "contracts")
        }

        toast({
          title: "تم الاستيراد بنجاح",
          description: "تم استيراد البيانات من النسخة الاحتياطية",
        })
      } catch (error) {
        console.error("Error processing JSON file:", error)
        toast({
          title: "خطأ في معالجة الملف",
          description: "تأكد من صحة تنسيق ملف JSON",
          variant: "destructive",
        })
      } finally {
        setIsProcessing(false)
      }
    }

    reader.readAsText(file)
  }

  const processImportData = (data: any[], targetSection = section) => {
    let importCount = 0
    let errorCount = 0
    const errors: string[] = []

    const normalizeStatus = (status: string): string => {
      if (!status) return "available"

      const statusMap: Record<string, string> = {
        available: "available",
        متاح: "available",
        vacant: "available",
        free: "available",
        rented: "rented",
        مؤجر: "rented",
        occupied: "rented",
        leased: "rented",
        maintenance: "maintenance",
        صيانة: "maintenance",
        under_repair: "maintenance",
        repair: "maintenance",
      }

      return statusMap[status.toLowerCase().trim()] || "available"
    }

    const normalizeClientType = (type: string): string => {
      if (!type) return "tenant"

      const typeMap: Record<string, string> = {
        tenant: "tenant",
        مستأجر: "tenant",
        renter: "tenant",
        owner: "owner",
        مالك: "owner",
        landlord: "owner",
        buyer: "buyer",
        مشتري: "buyer",
        purchaser: "buyer",
      }

      return typeMap[type.toLowerCase().trim()] || "tenant"
    }

    data.forEach((item: any, index: number) => {
      try {
        switch (targetSection) {
          case "properties":
            const propertyData = {
              name: item["اسم العقار"] || item.name || "",
              location: item["الموقع"] || item.location || "",
              type: item["النوع"] || item.type || "residential",
              status: normalizeStatus(item["الحالة"] || item.status || "available"),
              totalUnits: Number.parseInt(item["إجمالي الوحدات"] || item.totalUnits || "1"),
              availableUnits: Number.parseInt(
                item["الوحدات المتاحة"] || item.availableUnits || item["إجمالي الوحدات"] || item.totalUnits || "1",
              ),
              rentedUnits: Number.parseInt(item["الوحدات المؤجرة"] || item.rentedUnits || "0"),
              floors: Number.parseInt(item["الطوابق"] || item.floors || "1"),
              price: Number.parseFloat(item["السعر"] || item.price || "0"),
              currency: item["العملة"] || item.currency || "SAR",
            }
            try {
              addProperty(propertyData)
              importCount++
            } catch (error) {
              errorCount++
              errors.push(`الصف ${index + 1}: ${error.message}`)
            }
            break

          case "clients":
            const clientData = {
              name: item["اسم العميل"] || item.name || "",
              email: item["البريد الإلكتروني"] || item.email || "",
              phone: item["رقم الهاتف"] || item.phone || "",
              type: normalizeClientType(item["النوع"] || item.type || "tenant"),
              address: item["العنوان"] || item.address || "",
              idNumber: item["رقم الهوية"] || item.idNumber || "",
              nationality: item["الجنسية"] || item.nationality || "",
              properties: Array.isArray(item["العقارات"])
                ? item["العقارات"]
                : Array.isArray(item.properties)
                  ? item.properties
                  : [],
            }
            try {
              addClient(clientData)
              importCount++
            } catch (error) {
              errorCount++
              errors.push(`الصف ${index + 1}: ${error.message}`)
            }
            break

          case "contracts":
            const contractData = {
              propertyId: Number.parseInt(item["معرف العقار"] || item.propertyId || "1"),
              clientId: Number.parseInt(item["معرف العميل"] || item.clientId || "1"),
              startDate: item["تاريخ البداية"] || item.startDate || "",
              endDate: item["تاريخ النهاية"] || item.endDate || "",
              monthlyRent: Number.parseFloat(item["قيمة الإيجار"] || item.monthlyRent || "0"),
              paymentSchedule: item["جدولة الدفع"] || item.paymentSchedule || "monthly",
              currency: item["العملة"] || item.currency || "SAR",
              paymentMethod: item["طريقة الدفع"] || item.paymentMethod || "cash",
              unitNumber: item["رقم الوحدة"] || item.unitNumber || "1",
            }
            try {
              addContract(contractData)
              importCount++
            } catch (error) {
              errorCount++
              errors.push(`الصف ${index + 1}: ${error.message}`)
            }
            break

          default:
            console.log(`Import for ${targetSection} not implemented yet`)
        }
      } catch (error) {
        console.error(`Error importing item:`, error)
        errorCount++
        errors.push(`الصف ${index + 1}: خطأ في معالجة البيانات`)
      }
    })

    if (importCount > 0) {
      toast({
        title: "تم الاستيراد",
        description: `تم استيراد ${importCount} عنصر بنجاح${errorCount > 0 ? ` مع تجاهل ${errorCount} عنصر مكرر` : ""}`,
      })
    }

    if (errorCount > 0 && importCount === 0) {
      toast({
        title: "فشل الاستيراد",
        description: `تم تجاهل ${errorCount} عنصر بسبب التكرار أو الأخطاء`,
        variant: "destructive",
      })
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const fileExtension = file.name.split(".").pop()?.toLowerCase()

    if (fileExtension === "xlsx" || fileExtension === "xls") {
      processExcelFile(file)
    } else if (fileExtension === "json") {
      processJsonFile(file)
    } else {
      toast({
        title: "نوع ملف غير مدعوم",
        description: "يرجى اختيار ملف Excel أو JSON",
        variant: "destructive",
      })
    }

    // إعادة تعيين قيمة الإدخال
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            استيراد البيانات - {getSectionTitle(section)}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">خيارات الاستيراد</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={handleFileSelect}
                disabled={isProcessing}
                className="w-full justify-start bg-transparent"
                variant="outline"
              >
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                {isProcessing ? "جاري المعالجة..." : "اختيار ملف Excel أو JSON"}
              </Button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </CardContent>
          </Card>

          <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-warning mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-warning mb-1">تنبيه هام</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>تأكد من صحة تنسيق البيانات في الملف</li>
                  <li>الاستيراد سيضيف البيانات الجديدة فقط</li>
                  <li>لن يتم حذف البيانات الموجودة</li>
                  <li>انسخ بياناتك احتياطياً قبل الاستيراد</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
