"use client"

import { useLanguage } from "@/lib/language-context"
import { Button } from "@/components/ui/button"

export function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage()

  return (
    <Button variant="ghost" size="sm" onClick={toggleLanguage} className="h-9 px-3 text-sm font-medium">
      {language === "ar" ? "EN" : "ع"}
    </Button>
  )
}
