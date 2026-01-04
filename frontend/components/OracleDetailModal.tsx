import { motion, AnimatePresence } from 'framer-motion'
import { X, TrendingUp, TrendingDown, Activity, Clock } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getSingleOraclePrice, getPrediction } from '@/services/api'
import BetModal from './BetModal'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface OracleDetailModalProps {
  isOpen: boolean
  onClose: () => void
  oracle: {
    id: number
    name: string
    price: number
    change24h: number
  }
}

export default function OracleDetailModal({ isOpen, onClose, oracle }: OracleDetailModalProps) {
  const [livePrice, setLivePrice] = useState(oracle.price)
  const [prediction, setPrediction] = useState<any>(null)
  const [loadingPrediction, setLoadingPrediction] = useState(true)
  const [betModalOpen, setBetModalOpen] = useState(false)
  const [priceHistory, setPriceHistory] = useState<any[]>([])
  const [timeframe, setTimeframe] = useState<'1H' | '4H' | '24H'>('1H')

  useEffect(() => {
    if (isOpen) {
      // Fetch live data
      const fetchData = async () => {
        try {
          const priceData = await getSingleOraclePrice(oracle.id)
          if (priceData) {
            setLivePrice(priceData.price)
          }

          const predData = await getPrediction(oracle.id, 60)
          setPrediction(predData)
          setLoadingPrediction(false)
        } catch (error) {
          console.error('Error fetching oracle details:', error)
          setLoadingPrediction(false)
        }
      }

      fetchData()
      const interval = setInterval(fetchData, 5000)
      return () => clearInterval(interval)
    }
  }, [isOpen, oracle.id])

  const handlePlaceBet = () => {
    if (prediction) {
      setBetModalOpen(true)
    }
  }

  // Generate simulated historical price data
  const generatePriceHistory = (currentPrice: number, hours: number) => {
    const points = hours === 1 ? 12 : hours === 4 ? 24 : 48 // 5min intervals for 1H, 10min for 4H, 30min for 24H
    const data = []
    const now = Date.now()
    let price = currentPrice * 0.98 // Start slightly lower
    
    for (let i = 0; i < points; i++) {
      const timeAgo = hours === 1 ? (points - i) * 5 : hours === 4 ? (points - i) * 10 : (points - i) * 30
      const timestamp = new Date(now - timeAgo * 60 * 1000)
      
      // Add some realistic price movement
      const change = (Math.random() - 0.48) * (currentPrice * 0.005)
      price += change
      
      data.push({
        time: timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        price: parseFloat(price.toFixed(2)),
        timestamp: timestamp.getTime(),
      })
    }
    
    return data
  }

  useEffect(() => {
    if (isOpen) {
      // Generate initial price history
      setPriceHistory(generatePriceHistory(oracle.price, timeframe === '1H' ? 1 : timeframe === '4H' ? 4 : 24))
    }
  }, [isOpen, oracle.price, timeframe])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="glass-card max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header */}
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center font-bold text-2xl">
                  {oracle.id}
                </div>
                <div>
                  <h2 className="text-3xl font-bold gradient-text">{oracle.name}</h2>
                  <p className="text-gray-400">Oracle #{oracle.id}</p>
                </div>
              </div>

              {/* Live Price */}
              <div className="bg-gray-800/50 rounded-lg p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Current Price</p>
                    <p className="text-4xl font-bold">${livePrice.toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm mb-1">24h Change</p>
                    <div className={`flex items-center space-x-2 ${oracle.change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {oracle.change24h >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                      <span className="text-2xl font-bold">
                        {oracle.change24h >= 0 ? '+' : ''}{oracle.change24h.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 text-gray-400 text-sm">
                  <Activity className="w-4 h-4" />
                  <span>Live feed • Updated every 5 seconds</span>
                </div>
              </div>

              {/* Price Chart */}
              <div className="bg-gray-800/50 rounded-lg p-6 mb-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold">Price History</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setTimeframe('1H')}
                      className={`px-4 py-1 rounded text-sm font-semibold transition-all ${
                        timeframe === '1H' ? 'bg-primary-500' : 'bg-gray-700 hover:bg-gray-600'
                      }`}
                    >
                      1H
                    </button>
                    <button
                      onClick={() => setTimeframe('4H')}
                      className={`px-4 py-1 rounded text-sm font-semibold transition-all ${
                        timeframe === '4H' ? 'bg-primary-500' : 'bg-gray-700 hover:bg-gray-600'
                      }`}
                    >
                      4H
                    </button>
                    <button
                      onClick={() => setTimeframe('24H')}
                      className={`px-4 py-1 rounded text-sm font-semibold transition-all ${
                        timeframe === '24H' ? 'bg-primary-500' : 'bg-gray-700 hover:bg-gray-600'
                      }`}
                    >
                      24H
                    </button>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={priceHistory}>
                    <defs>
                      <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="time" 
                      stroke="#9ca3af"
                      tick={{ fontSize: 12 }}
                      interval={timeframe === '1H' ? 2 : timeframe === '4H' ? 4 : 8}
                    />
                    <YAxis 
                      stroke="#9ca3af"
                      tick={{ fontSize: 12 }}
                      domain={['dataMin - 5', 'dataMax + 5']}
                      tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        border: '1px solid #374151', 
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                      formatter={(value: any) => [`$${value.toFixed(2)}`, 'Price']}
                      labelFormatter={(label) => `Time: ${label}`}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#0ea5e9" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#priceGradient)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* AI Prediction */}
              <div className="bg-gradient-to-br from-primary-500/10 to-accent-500/10 border border-primary-500/30 rounded-lg p-6 mb-6">
                <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
                  <span>AI Prediction</span>
                  {loadingPrediction && <span className="animate-spin">⏳</span>}
                </h3>

                {loadingPrediction ? (
                  <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"></div>
                    <p className="text-gray-400 mt-2">Generating prediction...</p>
                  </div>
                ) : prediction ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Direction</span>
                      <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-bold ${
                        prediction.direction === 'UP' 
                          ? 'bg-green-500/20 text-green-400 border border-green-500' 
                          : 'bg-red-500/20 text-red-400 border border-red-500'
                      }`}>
                        {prediction.direction === 'UP' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                        <span>{prediction.direction}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Confidence</span>
                      <span className="text-xl font-bold text-primary-400">{prediction.confidence_percent.toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Target Price</span>
                      <span className="text-xl font-bold text-primary-400">${prediction.predicted_price.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Expected Change</span>
                      <span className={`text-lg font-bold ${prediction.price_change_percent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {prediction.price_change_percent >= 0 ? '+' : ''}{prediction.price_change_percent.toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-400">Time Horizon</span>
                      </div>
                      <span className="font-semibold">{prediction.horizon_minutes} minutes</span>
                    </div>

                    {/* Place Bet Button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handlePlaceBet}
                      className="w-full mt-4 py-3 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg font-bold text-lg hover:shadow-lg hover:shadow-primary-500/50 transition-all"
                    >
                      Place Bet on This Prediction
                    </motion.button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-400">Unable to generate prediction. Please try again.</p>
                  </div>
                )}
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-800/30 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Oracle Type</p>
                  <p className="font-semibold">Decentralized</p>
                </div>
                <div className="bg-gray-800/30 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Network</p>
                  <p className="font-semibold">QIE Testnet</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bet Modal */}
          {prediction && (
            <BetModal
              isOpen={betModalOpen}
              onClose={() => setBetModalOpen(false)}
              prediction={{
                asset: oracle.name,
                oracleId: oracle.id,
                prediction: prediction.direction,
                confidence: prediction.confidence_percent,
                currentPrice: prediction.current_price,
                targetPrice: prediction.predicted_price,
                timeframe: `${prediction.horizon_minutes}min`,
              }}
            />
          )}
        </>
      )}
    </AnimatePresence>
  )
}
