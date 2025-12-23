"use client"

import type React from "react"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useLanguage } from "@/lib/language-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Loader2 } from "lucide-react"
import type { UserRole, ServiceType } from "@/lib/types"

export function SignUpForm() {
  const searchParams = useSearchParams()
  const defaultRole = (searchParams.get("role") as UserRole) || "customer"
  const { t } = useLanguage()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [role, setRole] = useState<UserRole>(defaultRole)\n  const [serviceCategories, setServiceCategories] = useState<ServiceType[]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (role === "provider" && serviceCategories.length === 0) {
      setError(t("errors.no_service_selected"))
      setLoading(false)
      return
    }

    try {
      await signUp(email, password, name, phone, role, serviceCategories)
      router.push("/")
    } catch (err: any) {
      setError(err.message || "Failed to create account")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        <Label>{t("auth.role")}</Label>
        <RadioGroup value={role} onValueChange={(value) => setRole(value as UserRole)} className="gap-3">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <RadioGroupItem value="customer" id="customer" />
            <Label htmlFor="customer" className="font-normal cursor-pointer">
              {t("auth.role.customer")}
            </Label>
          </div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <RadioGroupItem value="provider" id="provider" />
            <Label htmlFor="provider" className="font-normal cursor-pointer">
              {t("auth.role.provider")}
            </Label>
          </div>
        </RadioGroup>
      </div>

      {role === "provider" && (
        <div className="space-y-3">
          <Label>{t("service_categories.select_category")}</Label>
          <div className="grid grid-cols-2 gap-4">
            {["plumber", "electrician", "carpenter", "technician"].map((category) => (
              <div key={category} className="flex items-center space-x-2 rtl:space-x-reverse">
                <Checkbox
                  id={category}
                  checked={serviceCategories.includes(category as ServiceType)}
                  onCheckedChange={(checked) => {
                    setServiceCategories((prev) => {
                      if (checked) {
                        return [...prev, category as ServiceType]
                      } else {
                        return prev.filter((c) => c !== category)
                      }
                    })
                  }}
                />
                <Label htmlFor={category} className="font-normal cursor-pointer">
                  {t(`service_categories.${category}`)}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">{t("auth.name")}</Label>
        <Input
          id="name"
          type="text"
          placeholder="John Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={loading}
          className="h-11"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">{t("auth.phone")}</Label>
        <Input
          id="phone"
          type="tel"
          placeholder="+20 123 456 7890"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          disabled={loading}
          className="h-11"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">{t("auth.email")}</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
          className="h-11"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">{t("auth.password")}</Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          disabled={loading}
          className="h-11"
        />
      </div>

      <Button type="submit" className="w-full h-11" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {t("auth.signup.button")}
      </Button>
    </form>
  )
}
