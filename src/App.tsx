import { useEffect } from 'react'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { TabBar } from './components/ui/TabBar'
import { DelerView } from './components/del/DelerView'
import { KurserView } from './components/kurs/KurserView'
import { usePromptStore } from './store/usePromptStore'

function App() {
  const activeTab = usePromptStore(s => s.activeTab)
  const setActiveTab = usePromptStore(s => s.setActiveTab)
  const isLoading = usePromptStore(s => s.isLoading)
  const loadError = usePromptStore(s => s.loadError)
  const isDirty = usePromptStore(s => s.isDirty)
  const loadFromServer = usePromptStore(s => s.loadFromServer)

  // Warn before leaving the page with unsaved changes
  useEffect(() => {
    if (!isDirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-sm">Laster data...</p>
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md px-4">
          <div className="text-red-500 text-4xl mb-4">⚠</div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Kunne ikke laste data</h2>
          <p className="text-sm text-gray-600 mb-4">{loadError}</p>
          <button
            onClick={() => loadFromServer()}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Prøv igjen
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-3 md:p-6">
          <TabBar active={activeTab} onChange={setActiveTab} />
          {activeTab === 'deler' ? <DelerView /> : <KurserView />}
        </main>
      </div>
    </div>
  )
}

export default App
