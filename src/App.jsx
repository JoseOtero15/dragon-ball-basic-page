import { useEffect, useMemo, useRef, useState } from 'react'
import CardList from './components/CardList'
import Viewer3D from './components/Viewer3D'
import { resolveModelForCharacter } from './data/placeholderModels'
import styles from './App.module.css'
import invocationSoundSrc from './assets/sonidos/sonido_invocar.mp3'

/**
 * App renders the full Dragon Ball card experience, including data fetching,
 * card selection and the 3D invocation workflow.
 */
function App() {
  const [characters, setCharacters] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedCharacter, setSelectedCharacter] = useState(null)
  const [isInvoked, setIsInvoked] = useState(false)
  const invocationAudioRef = useRef(null)
  const invocationEndedHandlerRef = useRef(null)

  useEffect(() => {
    let ignoreResponse = false
    const controller = new AbortController()

    const fetchCharacters = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch('https://dragonball-api.com/api/characters?limit=58', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('No se pudieron cargar los personajes.')
        }

        const payload = await response.json()
        if (ignoreResponse) return

        const extractedCharacters = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.items)
          ? payload.items
          : Array.isArray(payload?.characters)
          ? payload.characters
          : Array.isArray(payload?.data)
          ? payload.data
          : []

        const sanitizedCharacters = extractedCharacters.filter(
          (character) => character?.id && character?.image && character?.name,
        )

        setCharacters(sanitizedCharacters)
      } catch (fetchError) {
        if (!ignoreResponse && fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Ocurrió un error inesperado.')
        }
      } finally {
        if (!ignoreResponse) {
          setIsLoading(false)
        }
      }
    }

    fetchCharacters()

    return () => {
      ignoreResponse = true
      controller.abort()
    }
  }, [])

  const stopAudioSequence = () => {
    if (invocationAudioRef.current) {
      if (invocationEndedHandlerRef.current) {
        invocationAudioRef.current.removeEventListener('ended', invocationEndedHandlerRef.current)
      }
      invocationAudioRef.current.pause()
      invocationAudioRef.current.currentTime = 0
      invocationAudioRef.current = null
      invocationEndedHandlerRef.current = null
    }

    invocationEndedHandlerRef.current = null
  }

  useEffect(() => {
    return () => {
      stopAudioSequence()
    }
  }, [])

  const playInvocationSequence = () => {
    stopAudioSequence()

    const invocationAudio = new Audio(invocationSoundSrc)
    invocationAudio.volume = 0.55
    invocationAudioRef.current = invocationAudio

    const handleInvocationEnded = () => {
      invocationAudio.removeEventListener('ended', handleInvocationEnded)
      invocationAudioRef.current = null
    }

    invocationEndedHandlerRef.current = handleInvocationEnded
    invocationAudio.addEventListener('ended', handleInvocationEnded, { once: true })

    invocationAudio.play().catch(() => {
      invocationAudioRef.current = null
      invocationEndedHandlerRef.current = null
    })
  }

  const handleSelectCharacter = (character) => {
    setSelectedCharacter(character)
    setIsInvoked(false)
    stopAudioSequence()
  }

  const handleToggleInvocation = () => {
    setIsInvoked((previous) => {
      const nextState = !previous

      if (nextState) {
        playInvocationSequence()
      } else {
        stopAudioSequence()
      }

      return nextState
    })
  }

  const viewerModelUrl = useMemo(() => resolveModelForCharacter(selectedCharacter), [selectedCharacter])

  const charactersWithModelInfo = useMemo(
    () =>
      characters.map((character) => ({
        ...character,
        hasModel3D: Boolean(resolveModelForCharacter(character)),
      })),
    [characters],
  )

  const selectedCharacterHasModel = Boolean(viewerModelUrl)

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <p className={styles.tagline}>Juego de Cartas Anime — Dragon Ball</p>
        <h1 className={styles.title}>Dragon Ball 3D Summoner</h1>
        <p className={styles.subtitle}>
          Selecciona a tu guerrero favorito, invócalo y visualiza su poder en 3D.
        </p>
      </header>

      <main className={styles.content}>
        <section className={styles.cardsSection}>
          <h2 className={styles.sectionTitle}>Cartas disponibles</h2>
          <CardList
            characters={charactersWithModelInfo}
            isLoading={isLoading}
            error={error}
            onSelect={handleSelectCharacter}
            selectedCharacterId={selectedCharacter?.id}
          />
        </section>

        <aside className={styles.detailSection}>
          <h2 className={styles.sectionTitle}>Detalle del personaje</h2>
          {selectedCharacter ? (
            <div className={styles.detailCard}>
              <div className={styles.detailHeader}>
                <div className={styles.detailImageWrapper}>
                  <img
                    src={selectedCharacter.image}
                    alt={`Retrato de ${selectedCharacter.name}`}
                    className={styles.detailImage}
                  />
                </div>
                <div className={styles.detailInfo}>
                  <h3 className={styles.detailName}>{selectedCharacter.name}</h3>
                  <p className={styles.detailText}>
                    <span>Raza:</span> {selectedCharacter.race || 'Desconocida'}
                  </p>
                  <p className={styles.detailText}>
                    <span>KI:</span> {selectedCharacter.ki || selectedCharacter.maxKi || 'N/D'}
                  </p>
                  <p className={styles.detailText}>
                    <span>Estado:</span> {selectedCharacter.status || 'Desconocido'}
                  </p>
                  {!selectedCharacterHasModel && (
                    <p className={styles.detailWarning}>Este personaje aún no tiene modelo 3D.</p>
                  )}
                </div>
              </div>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.invokeButton}
                  onClick={handleToggleInvocation}
                >
                  {isInvoked ? 'Desinvocar' : 'Invocar'}
                </button>
              </div>
              {isInvoked ? (
                viewerModelUrl ? (
                  <Viewer3D modelUrl={viewerModelUrl} title={selectedCharacter.name} />
                ) : (
                  <p className={styles.helperText}>
                    No tenemos un modelo 3D para este personaje todavía, pero pronto se unirá a la
                    batalla.
                  </p>
                )
              ) : (
                <p className={styles.helperText}>
                  Presiona “Invocar” para abrir el visualizador 3D.
                </p>
              )}
            </div>
          ) : (
            <div className={styles.placeholderCard}>
              <p className={styles.helperText}>
                Selecciona una carta para descubrir sus estadísticas y poder invocarla.
              </p>
            </div>
          )}
        </aside>
      </main>
    </div>
  )
}

export default App
