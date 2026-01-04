import { motion } from 'framer-motion'
import { Brain, TrendingUp, Clock, Target } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getAllPredictions, Prediction as ApiPrediction } from '@/services/api'
import BetModal from './BetModal'

interface PredictionDisplay {
  asset: string
  oracleId: number
  prediction: 'UP' | 'DOWN'
  confidence: number
  timeframe: string
  currentPrice: number
  targetPrice: number
}

export default function AIPredictions() {
  const [predictions, setPredictions] = useState<PredictionDisplay[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPrediction, setSelectedPrediction] = useState<PredictionDisplay | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const handlePlaceBet = (prediction: PredictionDisplay) => {
    setSelectedPrediction(prediction)
    setModalOpen(true)
  }

  const fetchPredictions = async () => {
    try {
      const apiPredictions = await getAllPredictions(60) // 1 hour predictions
      
      if (apiPredictions.length > 0) {
        // Take top 3 predictions with highest confidence
        const topPredictions = apiPredictions
          .sort((a, b) => b.confidence - a.confidence)
          .slice(0, 3)
          .map(p => ({
            asset: `${p.oracle_name}`,
            oracleId: p.oracle_id,
            prediction: p.direction,
            confidence: p.confidence_percent,
            timeframe: `${p.horizon_minutes}min`,
            currentPrice: p.current_price,
            targetPrice: p.predicted_price,
          }))
        
        setPredictions(topPredictions)
        setLoading(false)
      }
    } catch (error) {
      console.error('Failed to fetch predictions:', error)
    }
  }

  useEffect(() => {
    fetchPredictions()
    const interval = setInterval(fetchPredictions, 10000) // Update every 10 seconds
    return () => clearInterval(interval)
  }, [])

  return (
    <section id="predictions" className="py-16 px-4 bg-gradient-to-b from-transparent to-gray-900/50">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Brain className="w-6 h-6 text-accent-400 animate-pulse" />
            <h2 className="text-4xl font-bold gradient-text">AI-Powered Predictions</h2>
          </div>
          <p className="text-gray-400 text-lg">LSTM Neural Network analyzing 10,000+ data points per second</p>
        </motion.div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-500"></div>
            <p className="text-gray-400 mt-4">Generating AI predictions...</p>
          </div>
        ) : predictions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">No predictions available. Make sure the backend model is loaded.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {predictions.map((pred, index) => (
            <motion.div
              key={pred.asset}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15, duration: 0.5 }}
              className="glass-card p-6 relative overflow-hidden group"
            >
              {/* Animated Background */}
              <motion.div
                className={`absolute inset-0 bg-gradient-to-br ${
                  pred.prediction === 'UP'
                    ? 'from-green-500/10 to-emerald-500/10'
                    : 'from-red-500/10 to-rose-500/10'
                }`}
                animate={{ opacity: [0.2, 0.4, 0.2] }}
                transition={{ duration: 3, repeat: Infinity }}
              />

              <div className="relative z-10">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold">{pred.asset}</h3>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-400">{pred.timeframe}</span>
                  </div>
                </div>

                {/* Prediction */}
                <div className="mb-6">
                  <div
                    className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-bold text-lg ${
                      pred.prediction === 'UP'
                        ? 'bg-green-500 bg-opacity-20 border border-green-500 text-green-400'
                        : 'bg-red-500 bg-opacity-20 border border-red-500 text-red-400'
                    }`}
                  >
                    <TrendingUp
                      className={`w-5 h-5 ${pred.prediction === 'DOWN' ? 'rotate-180' : ''}`}
                    />
                    <span>{pred.prediction}</span>
                  </div>
                </div>

                {/* Confidence */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">AI Confidence</span>
                    <span className="text-sm font-bold">{pred.confidence}%</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pred.confidence}%` }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5 + index * 0.15, duration: 1 }}
                      className={`h-full rounded-full ${
                        pred.confidence > 80
                          ? 'bg-gradient-to-r from-green-500 to-emerald-400'
                          : 'bg-gradient-to-r from-yellow-500 to-orange-400'
                      }`}
                    />
                  </div>
                </div>

                {/* Price Targets */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Current Price</span>
                    <span className="text-sm font-semibold">${pred.currentPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Target className="w-4 h-4 text-primary-400" />
                      <span className="text-sm text-gray-400">Target Price</span>
                    </div>
                    <span className="text-sm font-semibold text-primary-400">
                      ${pred.targetPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handlePlaceBet(pred)}
                  className="w-full mt-6 py-3 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-primary-500/50 transition-all"
                >
                  Place Prediction
                </motion.button>
              </div>
            </motion.div>
          ))}
          </div>
        )}
      </div>

      {/* Bet Modal */}
      {selectedPrediction && (
        <BetModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          prediction={selectedPrediction}
        />
      )}
    </section>
  )
}
