import { useMemo } from 'react'
import { usePromptStore } from '../store/usePromptStore'
import type { Del, Kurs } from '../types'

export function useFilteredDeler(): Del[] {
  const deler = usePromptStore(s => s.data.deler)
  const searchQuery = usePromptStore(s => s.searchQuery)
  const selectedTagIds = usePromptStore(s => s.selectedTagIds)

  return useMemo(() => {
    let result = deler

    // Tag filtering
    if (selectedTagIds.length > 0) {
      result = result.filter(del =>
        del.tags.some(t => selectedTagIds.includes(t))
      )
    }

    // Search filtering
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result
        .map(del => ({
          ...del,
          prompts: del.prompts.filter(p =>
            p.text.toLowerCase().includes(q)
          ),
        }))
        .filter(del =>
          del.name.toLowerCase().includes(q) || del.prompts.length > 0
        )
    }

    return result
  }, [deler, searchQuery, selectedTagIds])
}

export function useFilteredKurser(): Kurs[] {
  const kurser = usePromptStore(s => s.data.kurser)
  const deler = usePromptStore(s => s.data.deler)
  const searchQuery = usePromptStore(s => s.searchQuery)
  const selectedTagIds = usePromptStore(s => s.selectedTagIds)
  const filterKundekurs = usePromptStore(s => s.filterKundekurs)

  return useMemo(() => {
    let result = kurser

    // Kundekurs filtering
    if (filterKundekurs) {
      result = result.filter(kurs => kurs.isKundekurs)
    }

    // Tag filtering
    if (selectedTagIds.length > 0) {
      result = result.filter(kurs => {
        const kursMatch = kurs.tags.some(t => selectedTagIds.includes(t))
        const delMatch = kurs.delIds.some(delId => {
          const del = deler.find(d => d.id === delId)
          return del?.tags.some(t => selectedTagIds.includes(t))
        })
        return kursMatch || delMatch
      })
    }

    // Search filtering
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(kurs =>
        kurs.name.toLowerCase().includes(q) ||
        kurs.description?.toLowerCase().includes(q) ||
        kurs.kundenavn?.toLowerCase().includes(q) ||
        kurs.delIds.some(delId => {
          const del = deler.find(d => d.id === delId)
          return del?.name.toLowerCase().includes(q) ||
            del?.prompts.some(p => p.text.toLowerCase().includes(q))
        })
      )
    }

    return result
  }, [kurser, deler, searchQuery, selectedTagIds, filterKundekurs])
}
