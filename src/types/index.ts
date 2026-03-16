export interface Tag {
  id: string
  name: string
  color?: string
}

export interface Prompt {
  id: string
  text: string
  order: number
}

export interface Resource {
  id: string
  name: string
  description?: string
}

export interface Del {
  id: string
  name: string
  tags: string[]
  resources: Resource[]
  prompts: Prompt[]
  order: number
}

export interface KursPrompt {
  id: string
  text: string
  order: number
}

export interface KursDelMeta {
  notat?: string
  prompts: KursPrompt[]
}

export interface Kurs {
  id: string
  name: string
  description?: string
  tags: string[]
  delIds: string[]
  varighet?: string
  isKundekurs: boolean
  kundenavn?: string
  dato?: string
  kursNotater?: { [delId: string]: KursDelMeta }
  order: number
}

export interface PromptBibliotekData {
  version: number
  tags: Tag[]
  deler: Del[]
  kurser: Kurs[]
}
