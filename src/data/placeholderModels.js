const modelModules = import.meta.glob('../assets/modelos/*.glb', {
  eager: true,
  import: 'default',
})

const modelsById = Object.entries(modelModules).reduce((accumulator, [path, moduleUrl]) => {
  const match = path.match(/\/(\d+)\.glb$/)
  if (match) {
    accumulator[match[1]] = moduleUrl
  }
  return accumulator
}, {})

/**
 * Obtiene la URL del modelo asociado a un id de personaje.
 */
export const getModelUrlById = (id) => {
  if (id === null || id === undefined) return null
  return modelsById[String(id)] || null
}

/**
 * Resuelve la URL del modelo para un personaje completo.
 */
export const resolveModelForCharacter = (character) => {
  if (!character) return null
  return getModelUrlById(character.id)
}

export default {
  modelsById,
  getModelUrlById,
  resolveModelForCharacter,
}

