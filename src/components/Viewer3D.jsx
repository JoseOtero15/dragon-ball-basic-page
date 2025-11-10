import PropTypes from 'prop-types'
import '@google/model-viewer'
import styles from './Viewer3D.module.css'

/**
 * Viewer3D encapsula el componente <model-viewer> para renderizar el placeholder en 3D.
 */
function Viewer3D({ modelUrl, title }) {
  return (
    <div className={styles.viewerContainer}>
      <model-viewer
        src={modelUrl}
        alt={`Modelo 3D de ${title}`}
        camera-controls
        auto-rotate
        ar
        ar-modes="webxr scene-viewer quick-look"
        className={styles.viewer}
        poster="https://modelviewer.dev/shared-assets/models/Astronaut.webp"
        exposure="1"
      />
    </div>
  )
}

Viewer3D.propTypes = {
  modelUrl: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
}

export default Viewer3D

