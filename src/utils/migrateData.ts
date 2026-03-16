import type { PromptBibliotekData } from '../types'

/**
 * Migrates v2 data to v3.
 * v3 adds optional kursNotater field to Kurs — no data transformation needed.
 */
export function migrateV2toV3(data: any): PromptBibliotekData {
  if (data.version >= 3) return data as PromptBibliotekData
  return { ...data, version: 3 }
}

/**
 * Migrates v1 data (Kurs > Tema > Del > Prompt) to v2 (flat Deler + Kurs with delIds).
 * - Flattens all deler from kurser[].temaer[].deler[] into a top-level deler[] array
 * - Merges Tema tags onto each Del
 * - Collects delIds for each Kurs
 * - Adds new default fields (resources, varighet, isKundekurs)
 */
export function migrateV1toV2(data: any): PromptBibliotekData {
  if (data.version >= 2) return data as PromptBibliotekData

  const allDeler: any[] = []
  const seenDelIds = new Set<string>()

  const migratedKurser = (data.kurser ?? []).map((kurs: any) => {
    const delIds: string[] = []

    for (const tema of kurs.temaer ?? []) {
      for (const del of tema.deler ?? []) {
        if (!seenDelIds.has(del.id)) {
          seenDelIds.add(del.id)
          // Merge tema tags onto the del
          const mergedTags = [...new Set([...(tema.tags ?? []), ...(del.tags ?? [])])]
          allDeler.push({
            id: del.id,
            name: del.name,
            tags: mergedTags,
            resources: del.resources ?? [],
            prompts: del.prompts ?? [],
            order: allDeler.length,
          })
        }
        delIds.push(del.id)
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { temaer, ...kursRest } = kurs
    return {
      ...kursRest,
      delIds,
      varighet: kurs.varighet ?? undefined,
      isKundekurs: kurs.isKundekurs ?? false,
      kundenavn: kurs.kundenavn ?? undefined,
      dato: kurs.dato ?? undefined,
    }
  })

  return {
    version: 2,
    tags: data.tags ?? [],
    deler: allDeler,
    kurser: migratedKurser,
  }
}
