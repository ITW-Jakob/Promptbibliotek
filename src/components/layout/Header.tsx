import { useState, useRef } from 'react'
import { Settings, Download, Upload, RotateCcw, Pencil, X, Save, Loader2 } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { SearchBar } from '../ui/SearchBar'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { TagManager } from '../tags/TagManager'
import { downloadJson, readJsonFile } from '../../utils/exportImport'

export function Header() {
  const editMode = usePromptStore(s => s.editMode)
  const toggleEditMode = usePromptStore(s => s.toggleEditMode)
  const searchQuery = usePromptStore(s => s.searchQuery)
  const setSearchQuery = usePromptStore(s => s.setSearchQuery)
  const exportData = usePromptStore(s => s.exportData)
  const importData = usePromptStore(s => s.importData)
  const resetToSeed = usePromptStore(s => s.resetToSeed)

  const isDirty = usePromptStore(s => s.isDirty)
  const isSaving = usePromptStore(s => s.isSaving)
  const saveError = usePromptStore(s => s.saveError)
  const saveToServer = usePromptStore(s => s.saveToServer)

  const [tagManagerOpen, setTagManagerOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = await readJsonFile(file)
      importData(data)
      setImportError(null)
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Ukjent feil')
    }
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="px-4 md:px-6 py-3 md:py-4">
        <div className="flex items-center gap-3 md:gap-4 flex-wrap">
          <h1 className="text-lg md:text-xl font-bold text-gray-900 shrink-0">Promptbibliotek</h1>

          <div className="flex-1 min-w-[180px] max-w-md order-last sm:order-none w-full sm:w-auto">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Søk i deler, kurs og prompts..."
            />
          </div>

          <div className="flex items-center gap-1 md:gap-1.5 shrink-0 ml-auto sm:ml-0">
            {/* Rediger-knapp */}
            <button
              onClick={toggleEditMode}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                editMode
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title={editMode ? 'Avslutt redigering' : 'Redigeringsmodus'}
            >
              {editMode ? <X size={16} /> : <Pencil size={16} />}
              {editMode ? 'Avslutt' : 'Rediger'}
            </button>

            {/* Lagre-knapp — kun synlig når det finnes ulagrede endringer */}
            {isDirty && (
              <button
                onClick={() => saveToServer()}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                title="Lagre endringer til server"
              >
                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {isSaving ? 'Lagrer...' : 'Lagre endringer'}
              </button>
            )}

            {editMode && (
              <button
                onClick={() => setTagManagerOpen(true)}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Administrer tagger"
              >
                <Settings size={18} />
              </button>
            )}

            <button
              onClick={() => downloadJson(exportData())}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Eksporter JSON"
            >
              <Download size={18} />
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Importer JSON"
            >
              <Upload size={18} />
            </button>

            <button
              onClick={() => setConfirmReset(true)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Tilbakestill til original"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>

        {importError && (
          <div className="mt-2 p-2 text-sm text-red-700 bg-red-50 rounded-lg">
            Importfeil: {importError}
            <button onClick={() => setImportError(null)} className="ml-2 underline">Lukk</button>
          </div>
        )}

        {saveError && (
          <div className="mt-2 p-2 text-sm text-red-700 bg-red-50 rounded-lg">
            Lagringsfeil: {saveError}
            <button
              onClick={() => saveToServer()}
              className="ml-2 underline"
            >
              Prøv igjen
            </button>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
      />

      <TagManager isOpen={tagManagerOpen} onClose={() => setTagManagerOpen(false)} />

      <ConfirmDialog
        isOpen={confirmReset}
        title="Tilbakestill"
        message="Er du sikker? Alle endringer blir slettet og erstattet med originaldata."
        confirmLabel="Tilbakestill"
        onConfirm={() => { resetToSeed(); setConfirmReset(false) }}
        onCancel={() => setConfirmReset(false)}
      />
    </header>
  )
}
