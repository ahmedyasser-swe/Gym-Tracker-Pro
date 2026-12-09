import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import en from './en.js'
import ar from './ar.js'

const DICTS = { en, ar }
const LANG_KEY = 'iron-track:lang'

export const LANGUAGES = [
  { id: 'en', label: 'English', dir: 'ltr' },
  { id: 'ar', label: 'العربية', dir: 'rtl' },
]

function readSaved() {
  try {
    const saved = window.localStorage.getItem(LANG_KEY)
    return saved && DICTS[saved] ? saved : 'en'
  } catch {
    return 'en'
  }
}

// The seven default days are stored as "Day 1" ... "Day 7". Their names are
// user data, so they are never rewritten in the database; only the way they are
// read is translated, and anything the user typed comes back untouched.
function dayLabel(name, lang) {
  if (lang !== 'ar' || typeof name !== 'string') return name
  const match = /^\s*day\s*(\d+)\s*$/i.exec(name)
  if (match) return `يوم ${match[1]}`
  // A ready-made split names its own rest day "Rest"; in Arabic it reads راحة.
  if (/^\s*rest\s*$/i.test(name)) return 'راحة'
  return name
}

// Latin digits joined by a hyphen read backwards inside Arabic text ("2-3"
// shows as "3-2"), so a range is wrapped in a left-to-right isolate. The marks
// are zero width, so nothing about spacing or layout changes.
const NUM_RANGE = /(\d+(?:[.,]\d+)?\s*[-\u2013]\s*\d+(?:[.,]\d+)?)/g
const keepRangeOrder = (text) => text.replace(NUM_RANGE, '\u2066$1\u2069')

const LanguageContext = createContext({ lang: 'en', dir: 'ltr', setLang: () => {}, t: (key) => key, dayLabel: (name) => name })

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(readSaved)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    try {
      window.localStorage.setItem(LANG_KEY, lang)
    } catch {
      // a full disk should not break the app
    }
  }, [lang, dir])

  const value = useMemo(() => ({
    lang,
    dir,
    setLang,
    dayLabel: (name) => dayLabel(name, lang),
    // Falls back to English, then to the key itself, so a gap shows up as a
    // readable English word rather than a blank space.
    t: (key, vars) => {
      const table = DICTS[lang] || en
      let text = table[key] ?? en[key] ?? key
      if (vars) {
        text = text.replace(/\{(\w+)\}/g, (match, name) => (vars[name] != null ? String(vars[name]) : match))
      }
      return lang === 'ar' ? keepRangeOrder(text) : text
    },
  }), [lang, dir])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useT() {
  return useContext(LanguageContext)
}
