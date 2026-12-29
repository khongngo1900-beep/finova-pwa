import { useEffect, useRef, useState } from 'react'

export interface WeatherState {
  temperature: number
  apparentTemperature: number
  humidity: number
  code: number
  place: string
}

export interface WeatherController {
  weather: WeatherState | null
  loading: boolean
  error: string
  refresh: () => void
}

export function useWeather(): WeatherController {
  const [weather, setWeather] = useState<WeatherState | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const requestId = useRef(0)

  const refresh = () => {
    const request = ++requestId.current
    setLoading(true)
    setError('')

    if (!navigator.geolocation) {
      setLoading(false)
      setError('Trình duyệt này không hỗ trợ xác định vị trí.')
      return
    }

    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const query = new URLSearchParams({
          latitude: String(coords.latitude),
          longitude: String(coords.longitude),
          current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code',
          timezone: 'auto',
        })
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`)
        if (!response.ok) throw new Error('Dịch vụ thời tiết đang bận. Hãy thử lại sau.')

        const result = await response.json() as {
          current?: {
            temperature_2m?: number
            apparent_temperature?: number
            relative_humidity_2m?: number
            weather_code?: number
          }
          timezone?: string
        }

        if (!result.current || request !== requestId.current) return

        const city = result.timezone?.split('/').at(-1)?.replaceAll('_', ' ') || 'Vị trí hiện tại'
        setWeather({
          temperature: result.current.temperature_2m ?? 0,
          apparentTemperature: result.current.apparent_temperature ?? 0,
          humidity: result.current.relative_humidity_2m ?? 0,
          code: result.current.weather_code ?? 0,
          place: city,
        })
      } catch (requestError) {
        if (request === requestId.current) {
          setError(requestError instanceof Error ? requestError.message : 'Không tải được thời tiết.')
        }
      } finally {
        if (request === requestId.current) setLoading(false)
      }
    }, (positionError) => {
      if (request !== requestId.current) return
      setLoading(false)
      setError(positionError.code === positionError.PERMISSION_DENIED
        ? 'Bạn chưa cấp quyền vị trí. Hãy cho phép vị trí để xem thời tiết.'
        : 'Không xác định được vị trí. Kiểm tra GPS và thử lại.')
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 15 * 60 * 1000 })
  }

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => {
      if (active) refresh()
    })
    return () => {
      active = false
      requestId.current += 1
    }
  }, [])

  return { weather, loading, error, refresh }
}
