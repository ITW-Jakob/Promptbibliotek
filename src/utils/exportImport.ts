import type { PromptBibliotekData } from '../types'
import { migrateV1toV2, migrateV2toV3 } from './migrateData'

export function downloadJson(data: PromptBibliotekData) {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const date = new Date().toISOString().slice(0, 10)
  const a = document.createElement('a')
  a.href = url
  a.download = `promptbibliotek-${date}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function readJsonFile(file: File): Promise<PromptBibliotekData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const raw = JSON.parse(reader.result as string)
        if (!raw.version || !Array.isArray(raw.tags)) {
          reject(new Error('Ugyldig filformat'))
          return
        }
        // Migrate through version chain
        let data = raw
        if (data.version < 2) data = migrateV1toV2(data)
        if (data.version < 3) data = migrateV2toV3(data)
        if (!Array.isArray(data.deler) || !Array.isArray(data.kurser)) {
          reject(new Error('Ugyldig filformat'))
          return
        }
        resolve(data as PromptBibliotekData)
      } catch {
        reject(new Error('Kunne ikke lese filen'))
      }
    }
    reader.onerror = () => reject(new Error('Feil ved lesing av fil'))
    reader.readAsText(file)
  })
}
