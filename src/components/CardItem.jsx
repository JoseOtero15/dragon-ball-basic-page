import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import styles from './CardItem.module.css'

/**
 * CardItem representa una carta individual de personaje, destacando al seleccionado.
 * Incluye un efecto parallax similar al prototipo original.
 */
function CardItem({ character, onSelect, isSelected, hasModel }) {
  const { image, name, status } = character
  const cardRef = useRef(null)
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 })
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [resetTimeoutId, setResetTimeoutId] = useState(null)

  useEffect(() => {
    if (!cardRef.current) return

    const resizeObserver = new ResizeObserver(() => {
      setCardSize({
        width: cardRef.current?.offsetWidth ?? 0,
        height: cardRef.current?.offsetHeight ?? 0,
      })
    })

    resizeObserver.observe(cardRef.current)
    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    return () => {
      if (resetTimeoutId) {
        clearTimeout(resetTimeoutId)
      }
    }
  }, [resetTimeoutId])

  const handleClick = () => {
    onSelect(character)
  }

  const handleMouseMove = (event) => {
    if (!cardRef.current) return

    const bounds = cardRef.current.getBoundingClientRect()
    setMousePosition({
      x: event.clientX - bounds.left - cardSize.width / 2,
      y: event.clientY - bounds.top - cardSize.height / 2,
    })
  }

  const handleMouseEnter = () => {
    if (resetTimeoutId) {
      clearTimeout(resetTimeoutId)
      setResetTimeoutId(null)
    }
  }

  const handleMouseLeave = () => {
    const timeout = setTimeout(() => {
      setMousePosition({ x: 0, y: 0 })
    }, 600)
    setResetTimeoutId(timeout)
  }

  const mousePX = cardSize.width ? mousePosition.x / cardSize.width : 0
  const mousePY = cardSize.height ? mousePosition.y / cardSize.height : 0

  const cardTransform = {
    transform: `rotateY(${mousePX * 30}deg) rotateX(${mousePY * -30}deg)`,
  }

  const imageTransform = {
    transform: `translateX(${mousePX * -30}px) translateY(${mousePY * -30}px)`,
    backgroundImage: `url(${image})`,
  }

  return (
    <div
      className={`${styles.cardWrap} ${isSelected ? styles.selectedWrap : ''}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          handleClick()
        }
      }}
      role="button"
      tabIndex={0}
      ref={cardRef}
    >
      <article className={`${styles.card} ${isSelected ? styles.selected : ''}`} style={cardTransform}>
        <div className={styles.cardBg} style={imageTransform} />
        <div className={styles.info}>
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.status}>
            Estado: <span>{status || 'Desconocido'}</span>
          </p>
          {!hasModel && <p className={styles.noModel}>Sin modelo 3D disponible</p>}
        </div>
      </article>
    </div>
  )
}

CardItem.propTypes = {
  character: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    image: PropTypes.string,
    name: PropTypes.string,
    status: PropTypes.string,
  }).isRequired,
  onSelect: PropTypes.func,
  isSelected: PropTypes.bool,
  hasModel: PropTypes.bool,
}

CardItem.defaultProps = {
  onSelect: () => {},
  isSelected: false,
  hasModel: true,
}

export default CardItem

