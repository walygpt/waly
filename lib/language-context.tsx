"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState, useCallback } from "react"

type Language = "ar" | "en"
type TranslationMap = Record<string, string>

interface LanguageContextType {
  language: Language
  toggleLanguage: () => void
  t: (key: string) => string
  isRTL: boolean
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

// Function to fetch translations from public folder
async function fetchTranslations(lang: Language): Promise<TranslationMap> {
  try {
    const response = await fetch(`/locales/${lang}.json`)
    if (!response.ok) {
      console.error(`Failed to load translations for ${lang}`)
      return {}
    }
    const data = await response.json()
    // Flatten the JSON object for easier key access
    const flatten = (obj: any, prefix = ""): TranslationMap =>
      Object.keys(obj).reduce((acc: TranslationMap, k) => {
        const newKey = prefix ? `${prefix}.${k}` : k
        if (typeof obj[k] === "object" && obj[k] !== null) {
          Object.assign(acc, flatten(obj[k], newKey))
        } else {
          acc[newKey] = obj[k]
        }
        return acc
      }, {})

    return flatten(data)
  } catch (error) {
    console.error("Error fetching translations:", error)
    return {}
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("ar")
  const [translations, setTranslations] = useState<TranslationMap>({})
  const [loading, setLoading] = useState(true)

  // Load initial language from localStorage and fetch translations
  useEffect(() => {
    const savedLanguage = (localStorage.getItem("language") as Language) || "ar"
    setLanguage(savedLanguage)
    fetchTranslations(savedLanguage).then((data) => {
      setTranslations(data)
      setLoading(false)
    })
  }, [])

  // Handle language change side effects (dir, lang attributes, localStorage)
  useEffect(() => {
    if (!loading) {
      const root = window.document.documentElement
      root.setAttribute("lang", language)
      root.setAttribute("dir", language === "ar" ? "rtl" : "ltr")
      localStorage.setItem("language", language)
    }
  }, [language, loading])

  // Function to toggle language and fetch new translations
  const toggleLanguage = useCallback(() => {
    setLoading(true)
    const newLang: Language = language === "ar" ? "en" : "ar"
    setLanguage(newLang)
    fetchTranslations(newLang).then((data) => {
      setTranslations(data)
      setLoading(false)
    })
  }, [language])

  // Translation function
  const t = useCallback(
    (key: string): string => {
      return translations[key] || key // Fallback to key if translation is missing
    },
    [translations],
  )

  const isRTL = language === "ar"

  if (loading) {
    // Optional: Render a loading state or just the children if the app can handle missing translations temporarily
    return <div className={isRTL ? "rtl" : "ltr"}>{children}</div>
  }

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
