import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { PromptBibliotekData, Kurs, Del, Tag, Resource } from '../types'
import { generateId } from '../utils/id'
import { fetchData, saveData } from '../utils/api'
import seedData from '../data/seed.json'

interface PromptStore {
  data: PromptBibliotekData
  editMode: boolean
  searchQuery: string
  selectedTagIds: string[]
  expandedIds: string[]
  activeTab: 'deler' | 'kurser'
  filterKundekurs: boolean
  selectedKursId: string | null

  // Server state
  isDirty: boolean
  isLoading: boolean
  isSaving: boolean
  saveError: string | null
  loadError: string | null

  // Server actions
  loadFromServer: () => Promise<void>
  saveToServer: () => Promise<void>

  // UI
  toggleEditMode: () => void
  setSearchQuery: (query: string) => void
  toggleTagFilter: (tagId: string) => void
  clearFilters: () => void
  toggleExpanded: (id: string) => void
  setExpanded: (id: string, expanded: boolean) => void
  setActiveTab: (tab: 'deler' | 'kurser') => void
  setFilterKundekurs: (value: boolean) => void
  selectKurs: (id: string | null) => void

  // Tag CRUD
  addTag: (name: string, color?: string) => void
  updateTag: (id: string, updates: Partial<Omit<Tag, 'id'>>) => void
  deleteTag: (id: string) => void

  // Del CRUD (flat, top-level)
  addDel: (name: string, tags?: string[]) => void
  updateDel: (id: string, updates: Partial<Omit<Del, 'id' | 'prompts' | 'order' | 'resources'>>) => void
  deleteDel: (id: string) => void
  reorderDeler: (delIds: string[]) => void

  // Resource CRUD
  addResource: (delId: string, name: string, description?: string) => void
  updateResource: (delId: string, resourceId: string, updates: Partial<Omit<Resource, 'id'>>) => void
  deleteResource: (delId: string, resourceId: string) => void

  // Prompt CRUD (simplified — only delId)
  addPrompt: (delId: string, text: string) => void
  updatePrompt: (delId: string, promptId: string, text: string) => void
  deletePrompt: (delId: string, promptId: string) => void

  // Kurs CRUD
  addKurs: (name: string, opts?: Partial<Omit<Kurs, 'id' | 'name' | 'order'>>) => void
  updateKurs: (id: string, updates: Partial<Omit<Kurs, 'id' | 'order'>>) => void
  deleteKurs: (id: string) => void
  addDelToKurs: (kursId: string, delId: string) => void
  removeDelFromKurs: (kursId: string, delId: string) => void
  reorderDelerInKurs: (kursId: string, delIds: string[]) => void

  // Kurs-specific content (notater + prompts per del)
  setKursNotat: (kursId: string, delId: string, notat: string) => void
  addKursPrompt: (kursId: string, delId: string, text: string) => void
  updateKursPrompt: (kursId: string, delId: string, promptId: string, text: string) => void
  deleteKursPrompt: (kursId: string, delId: string, promptId: string) => void

  // Data management
  exportData: () => PromptBibliotekData
  importData: (data: PromptBibliotekData) => void
  resetToSeed: () => void
}

export const usePromptStore = create<PromptStore>()(
  immer((set, get) => ({
    data: seedData as PromptBibliotekData,
    editMode: false,
    searchQuery: '',
    selectedTagIds: [],
    expandedIds: [] as string[],
    activeTab: 'deler' as 'deler' | 'kurser',
    filterKundekurs: false,
    selectedKursId: null as string | null,

    // Server state
    isDirty: false,
    isLoading: true,
    isSaving: false,
    saveError: null,
    loadError: null,

    // Server actions
    loadFromServer: async () => {
      set(state => {
        state.isLoading = true
        state.loadError = null
      })
      try {
        const data = await fetchData()
        set(state => {
          state.data = data as PromptBibliotekData
          state.isLoading = false
          state.isDirty = false
        })
      } catch (error) {
        set(state => {
          state.isLoading = false
          state.loadError = error instanceof Error ? error.message : 'Ukjent feil ved lasting'
        })
      }
    },

    saveToServer: async () => {
      const currentData = get().data
      set(state => {
        state.isSaving = true
        state.saveError = null
      })
      try {
        await saveData(currentData)
        set(state => {
          state.isSaving = false
          state.isDirty = false
        })
      } catch (error) {
        set(state => {
          state.isSaving = false
          state.saveError = error instanceof Error ? error.message : 'Ukjent feil ved lagring'
        })
      }
    },

    // UI
    toggleEditMode: () => set(state => { state.editMode = !state.editMode }),

    setSearchQuery: (query) => set(state => { state.searchQuery = query }),

    toggleTagFilter: (tagId) => set(state => {
      const idx = state.selectedTagIds.indexOf(tagId)
      if (idx >= 0) {
        state.selectedTagIds.splice(idx, 1)
      } else {
        state.selectedTagIds.push(tagId)
      }
    }),

    clearFilters: () => set(state => {
      state.searchQuery = ''
      state.selectedTagIds = []
      state.filterKundekurs = false
    }),

    toggleExpanded: (id) => set(state => {
      const idx = state.expandedIds.indexOf(id)
      if (idx >= 0) {
        state.expandedIds.splice(idx, 1)
      } else {
        state.expandedIds.push(id)
      }
    }),

    setExpanded: (id, expanded) => set(state => {
      const idx = state.expandedIds.indexOf(id)
      if (expanded && idx < 0) {
        state.expandedIds.push(id)
      } else if (!expanded && idx >= 0) {
        state.expandedIds.splice(idx, 1)
      }
    }),

    setActiveTab: (tab) => set(state => {
      state.activeTab = tab
      state.selectedKursId = null
    }),

    setFilterKundekurs: (value) => set(state => { state.filterKundekurs = value }),

    selectKurs: (id) => set(state => { state.selectedKursId = id }),

    // Tag CRUD
    addTag: (name, color) => set(state => {
      state.data.tags.push({ id: generateId(), name, color })
      state.isDirty = true
    }),

    updateTag: (id, updates) => set(state => {
      const tag = state.data.tags.find(t => t.id === id)
      if (tag) {
        Object.assign(tag, updates)
        state.isDirty = true
      }
    }),

    deleteTag: (id) => set(state => {
      state.data.tags = state.data.tags.filter(t => t.id !== id)
      for (const del of state.data.deler) {
        del.tags = del.tags.filter(t => t !== id)
      }
      for (const kurs of state.data.kurser) {
        kurs.tags = kurs.tags.filter(t => t !== id)
      }
      state.selectedTagIds = state.selectedTagIds.filter(t => t !== id)
      state.isDirty = true
    }),

    // Del CRUD
    addDel: (name, tags) => set(state => {
      state.data.deler.push({
        id: generateId(),
        name,
        tags: tags ?? [],
        resources: [],
        prompts: [],
        order: state.data.deler.length,
      })
      state.isDirty = true
    }),

    updateDel: (id, updates) => set(state => {
      const del = state.data.deler.find(d => d.id === id)
      if (del) {
        Object.assign(del, updates)
        state.isDirty = true
      }
    }),

    deleteDel: (id) => set(state => {
      state.data.deler = state.data.deler.filter(d => d.id !== id)
      // Remove from all kurser + clean up kursNotater
      for (const kurs of state.data.kurser) {
        kurs.delIds = kurs.delIds.filter(dId => dId !== id)
        if (kurs.kursNotater) {
          delete kurs.kursNotater[id]
        }
      }
      state.isDirty = true
    }),

    reorderDeler: (delIds) => set(state => {
      for (let i = 0; i < delIds.length; i++) {
        const del = state.data.deler.find(d => d.id === delIds[i])
        if (del) del.order = i
      }
      state.isDirty = true
    }),

    // Resource CRUD
    addResource: (delId, name, description) => set(state => {
      const del = state.data.deler.find(d => d.id === delId)
      if (del) {
        del.resources.push({ id: generateId(), name, description })
        state.isDirty = true
      }
    }),

    updateResource: (delId, resourceId, updates) => set(state => {
      const del = state.data.deler.find(d => d.id === delId)
      const resource = del?.resources.find(r => r.id === resourceId)
      if (resource) {
        Object.assign(resource, updates)
        state.isDirty = true
      }
    }),

    deleteResource: (delId, resourceId) => set(state => {
      const del = state.data.deler.find(d => d.id === delId)
      if (del) {
        del.resources = del.resources.filter(r => r.id !== resourceId)
        state.isDirty = true
      }
    }),

    // Prompt CRUD
    addPrompt: (delId, text) => set(state => {
      const del = state.data.deler.find(d => d.id === delId)
      if (del) {
        del.prompts.push({
          id: generateId(),
          text,
          order: del.prompts.length,
        })
        state.isDirty = true
      }
    }),

    updatePrompt: (delId, promptId, text) => set(state => {
      const del = state.data.deler.find(d => d.id === delId)
      const prompt = del?.prompts.find(p => p.id === promptId)
      if (prompt) {
        prompt.text = text
        state.isDirty = true
      }
    }),

    deletePrompt: (delId, promptId) => set(state => {
      const del = state.data.deler.find(d => d.id === delId)
      if (del) {
        del.prompts = del.prompts.filter(p => p.id !== promptId)
        state.isDirty = true
      }
    }),

    // Kurs CRUD
    addKurs: (name, opts) => set(state => {
      state.data.kurser.push({
        id: generateId(),
        name,
        description: opts?.description,
        tags: opts?.tags ?? [],
        delIds: opts?.delIds ?? [],
        varighet: opts?.varighet,
        isKundekurs: opts?.isKundekurs ?? false,
        kundenavn: opts?.kundenavn,
        dato: opts?.dato,
        kursNotater: opts?.kursNotater,
        order: state.data.kurser.length,
      })
      state.isDirty = true
    }),

    updateKurs: (id, updates) => set(state => {
      const kurs = state.data.kurser.find(k => k.id === id)
      if (kurs) {
        Object.assign(kurs, updates)
        state.isDirty = true
      }
    }),

    deleteKurs: (id) => set(state => {
      state.data.kurser = state.data.kurser.filter(k => k.id !== id)
      if (state.selectedKursId === id) {
        state.selectedKursId = null
      }
      state.isDirty = true
    }),

    addDelToKurs: (kursId, delId) => set(state => {
      const kurs = state.data.kurser.find(k => k.id === kursId)
      if (kurs && !kurs.delIds.includes(delId)) {
        kurs.delIds.push(delId)
        state.isDirty = true
      }
    }),

    removeDelFromKurs: (kursId, delId) => set(state => {
      const kurs = state.data.kurser.find(k => k.id === kursId)
      if (kurs) {
        kurs.delIds = kurs.delIds.filter(id => id !== delId)
        if (kurs.kursNotater) {
          delete kurs.kursNotater[delId]
        }
        state.isDirty = true
      }
    }),

    reorderDelerInKurs: (kursId, delIds) => set(state => {
      const kurs = state.data.kurser.find(k => k.id === kursId)
      if (kurs) {
        kurs.delIds = delIds
        state.isDirty = true
      }
    }),

    // Kurs-specific content
    setKursNotat: (kursId, delId, notat) => set(state => {
      const kurs = state.data.kurser.find(k => k.id === kursId)
      if (!kurs) return
      if (!kurs.kursNotater) kurs.kursNotater = {}
      if (!kurs.kursNotater[delId]) kurs.kursNotater[delId] = { prompts: [] }
      kurs.kursNotater[delId].notat = notat || undefined
      state.isDirty = true
    }),

    addKursPrompt: (kursId, delId, text) => set(state => {
      const kurs = state.data.kurser.find(k => k.id === kursId)
      if (!kurs) return
      if (!kurs.kursNotater) kurs.kursNotater = {}
      if (!kurs.kursNotater[delId]) kurs.kursNotater[delId] = { prompts: [] }
      kurs.kursNotater[delId].prompts.push({
        id: generateId(),
        text,
        order: kurs.kursNotater[delId].prompts.length,
      })
      state.isDirty = true
    }),

    updateKursPrompt: (kursId, delId, promptId, text) => set(state => {
      const kurs = state.data.kurser.find(k => k.id === kursId)
      const prompt = kurs?.kursNotater?.[delId]?.prompts.find(p => p.id === promptId)
      if (prompt) {
        prompt.text = text
        state.isDirty = true
      }
    }),

    deleteKursPrompt: (kursId, delId, promptId) => set(state => {
      const kurs = state.data.kurser.find(k => k.id === kursId)
      const meta = kurs?.kursNotater?.[delId]
      if (meta) {
        meta.prompts = meta.prompts.filter(p => p.id !== promptId)
        state.isDirty = true
      }
    }),

    // Data management
    exportData: () => get().data,

    importData: (data) => set(state => {
      state.data = data
      state.isDirty = true
    }),

    resetToSeed: () => set(state => {
      state.data = seedData as PromptBibliotekData
      state.isDirty = true
    }),
  }))
)
