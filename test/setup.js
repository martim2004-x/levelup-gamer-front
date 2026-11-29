// test/setup.js
// configuracion comun de pruebas
// usa act() en los tests
globalThis.IS_REACT_ACT_ENVIRONMENT = true

// almacenamiento limpio por prueba
beforeEach(() => {
  try {
    window.localStorage.clear()
  } catch {
    /* jsdom sin storage */
  }
})
