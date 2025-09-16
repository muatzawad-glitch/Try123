"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useApp, type Client } from "@/contexts/AppContext"
import { useToast } from "@/hooks/use-toast"

interface ClientFormProps {
  client?: Client
  onClose: () => void
}

export function ClientForm({ client, onClose }: ClientFormProps) {
  const { addClient, updateClient } = useApp()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: client?.name || "",
    phone: client?.phone || "",
    email: client?.email || "",
    idNumber: client?.idNumber || "",
    nationality: client?.nationality || "",
    address: client?.address || "",
    type: client?.type || "tenant",
    properties: client?.properties || [],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (client) {
      updateClient(client.id, formData)
      toast({
        title: "تم تحديث العميل بنجاح",
        description: "تم حفظ التغييرات",
      })
    } else {
      addClient(formData)
      toast({
        title: "تم إضافة العميل بنجاح",
        description: "تم إنشاء عميل جديد",
      })
    }

    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">الاسم</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="phone">رقم الهاتف</Label>
        <Input
          id="phone"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
      </div>

      <div>
        <Label htmlFor="idNumber">رقم الهوية</Label>
        <Input
          id="idNumber"
          value={formData.idNumber}
          onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="nationality">الجنسية</Label>
        <Input
          id="nationality"
          value={formData.nationality}
          onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="address">العنوان</Label>
        <Input
          id="address"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="type">نوع العميل</Label>
        <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tenant">مستأجر</SelectItem>
            <SelectItem value="owner">مالك</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2">
        <Button type="submit">{client ? "تحديث" : "إضافة"}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
      </div>
    </form>
  )
}
