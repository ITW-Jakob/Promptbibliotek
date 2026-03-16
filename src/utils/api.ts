import type { PromptBibliotekData } from '../types'

const API_BASE = '/api'

export async function fetchData(): Promise<PromptBibliotekData> {
  const response = await fetch(`${API_BASE}/data`)

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    throw new Error(
      (errorBody as { error?: string }).error ?? `Feil ved henting av data (${response.status})`
    )
  }

  return response.json()
}

export async function saveData(data: PromptBibliotekData): Promise<void> {
  const response = await fetch(`${API_BASE}/data`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    throw new Error(
      (errorBody as { error?: string }).error ?? `Feil ved lagring av data (${response.status})`
    )
  }
}
