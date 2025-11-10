import PropTypes from 'prop-types'
import CardItem from './CardItem'
import styles from './CardList.module.css'

/**
 * CardList muestra una cuadrícula de cartas consumiendo la información del API.
 */
function CardList({ characters, isLoading, error, onSelect, selectedCharacterId }) {
  if (isLoading) {
    return <p className={styles.feedback}>Cargando cartas desde la Cámara del Tiempo...</p>
  }

  if (error) {
    return (
      <p className={styles.feedback}>
        Algo salió mal: {error}. Intenta recargar para reunir más guerreros.
      </p>
    )
  }

  if (!characters.length) {
    return (
      <p className={styles.feedback}>
        No hay personajes disponibles en este momento. Revisa la API o intenta nuevamente más tarde.
      </p>
    )
  }

  return (
    <div className={styles.grid}>
      {characters.map((character) => (
        <CardItem
          key={character.id}
          character={character}
          isSelected={selectedCharacterId === character.id}
          hasModel={Boolean(character.hasModel3D)}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

CardList.propTypes = {
  characters: PropTypes.arrayOf(PropTypes.object),
  isLoading: PropTypes.bool,
  error: PropTypes.string,
  onSelect: PropTypes.func,
  selectedCharacterId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
}

CardList.defaultProps = {
  characters: [],
  isLoading: false,
  error: null,
  onSelect: () => {},
  selectedCharacterId: null,
}

export default CardList

