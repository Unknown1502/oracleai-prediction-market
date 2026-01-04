const API_BASE_URL = 'http://localhost:5000'

export interface OraclePrice {
  oracle_id: number
  oracle_name: string
  price: number
  timestamp: string
  change_24h?: number
}

export interface Prediction {
  success: boolean
  oracle_id: number
  oracle_name: string
  current_price: number
  predicted_price: number
  price_change: number
  price_change_percent: number
  direction: 'UP' | 'DOWN'
  confidence: number
  confidence_percent: number
  should_bet: boolean
  horizon_minutes: number
  timestamp: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  timestamp?: string
}

// Fetch all oracle prices
export async function getOraclePrices(): Promise<OraclePrice[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/oracles/prices`)
    const result: ApiResponse<OraclePrice[]> = await response.json()
    
    if (result.success && result.data) {
      return result.data
    }
    throw new Error(result.error || 'Failed to fetch oracle prices')
  } catch (error) {
    console.error('Error fetching oracle prices:', error)
    return []
  }
}

// Fetch single oracle price
export async function getSingleOraclePrice(oracleId: number): Promise<OraclePrice | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/oracles/${oracleId}/price`)
    const result: ApiResponse<OraclePrice> = await response.json()
    
    if (result.success && result.data) {
      return result.data
    }
    throw new Error(result.error || 'Failed to fetch oracle price')
  } catch (error) {
    console.error(`Error fetching oracle ${oracleId} price:`, error)
    return null
  }
}

// Get AI prediction
export async function getPrediction(oracleId: number, horizonMinutes: number = 5): Promise<Prediction | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        oracle_id: oracleId,
        horizon_minutes: horizonMinutes,
      }),
    })
    
    const result: Prediction = await response.json()
    
    if (result.success) {
      return result
    }
    throw new Error('Prediction failed')
  } catch (error) {
    console.error(`Error getting prediction for oracle ${oracleId}:`, error)
    return null
  }
}

// Get all predictions (for multiple oracles)
export async function getAllPredictions(horizonMinutes: number = 5): Promise<Prediction[]> {
  try {
    const predictions = await Promise.all(
      [0, 1, 2, 3, 4, 5, 6].map(oracleId => getPrediction(oracleId, horizonMinutes))
    )
    
    return predictions.filter((p): p is Prediction => p !== null)
  } catch (error) {
    console.error('Error fetching all predictions:', error)
    return []
  }
}

// Health check
export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`)
    const result = await response.json()
    return result.status === 'healthy'
  } catch (error) {
    console.error('Health check failed:', error)
    return false
  }
}
