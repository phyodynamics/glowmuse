"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { translations, Language, TranslationKey } from './translations'

interface LanguageContextType {
  lang: Language
  setLang: (lang: Language) => void
  t: TranslationKey
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  setLang: () => {},
  t: translations.en,
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('en')

  useEffect(() => {
    const saved = localStorage.getItem('glowmuse-lang') as Language | null
    if (saved && (saved === 'en' || saved === 'mm')) {
      setLangState(saved)
    }
  }, [])

  const setLang = useCallback((newLang: Language) => {
    setLangState(newLang)
    localStorage.setItem('glowmuse-lang', newLang)
  }, [])

  const t = translations[lang]

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
