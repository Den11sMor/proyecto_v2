import { useCallback, useEffect, useRef, useState } from 'react'

// Acepta consultas inline; una clave estable identifica los datos solicitados.
function useConsulta(consulta, { inicial = null, habilitada = true, clave = null } = {}) {
  const consultaActual = useRef(consulta)
  const valorInicial = useRef(inicial)
  const solicitud = useRef(0)
  const montado = useRef(false)
  const [estado, setEstado] = useState({
    clave,
    habilitada,
    datos: inicial,
    cargando: habilitada,
    error: '',
  })

  // Actualiza la función sin volver a consultar por cada render del componente.
  useEffect(() => {
    consultaActual.current = consulta
  }, [consulta])

  // Reintenta con la función vigente; solo clave y habilitada cambian su identidad.
  const cargar = useCallback(async () => {
    if (!montado.current) return
    const numero = ++solicitud.current
    const base = { clave, habilitada, datos: valorInicial.current, error: '' }
    setEstado({ ...base, cargando: habilitada })
    if (!habilitada) return

    try {
      const datos = await consultaActual.current()
      if (montado.current && numero === solicitud.current) {
        setEstado({ ...base, datos, cargando: false })
      }
    } catch (error) {
      if (montado.current && numero === solicitud.current) {
        setEstado({
          ...base,
          cargando: false,
          error: error?.message || 'No se pudo completar la consulta.',
        })
      }
    }
  }, [clave, habilitada])

  // Invalida respuestas pendientes al cambiar la consulta o desmontar la vista.
  useEffect(() => {
    montado.current = true
    cargar()
    return () => {
      montado.current = false
      solicitud.current += 1
    }
  }, [cargar])

  const vigente = Object.is(estado.clave, clave) && estado.habilitada === habilitada
  return {
    datos: vigente ? estado.datos : inicial,
    cargando: vigente ? estado.cargando : habilitada,
    error: vigente ? estado.error : '',
    cargar,
  }
}

export default useConsulta
