import { motion, AnimatePresence } from 'framer-motion'
import { X, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'
import { useState } from 'react'
import { useWallet } from '@/hooks/useWallet'

interface BetModalProps {
  isOpen: boolean
  onClose: () => void
  prediction: {
    asset: string
    oracleId: number
    prediction: 'UP' | 'DOWN'
    confidence: number
    currentPrice: number
    targetPrice: number
    timeframe: string
  }
}

export default function BetModal({ isOpen, onClose, prediction }: BetModalProps) {
  const { connected, address, connectWallet } = useWallet()
  const [betAmount, setBetAmount] = useState('0.1')
  const [placing, setPlacing] = useState(false)
  const [success, setSuccess] = useState(false)

  const handlePlaceBet = async () => {
    if (!connected) {
      await connectWallet()
      return
    }

    setPlacing(true)
    
    // Save bet to localStorage
    const bet = {
      id: `bet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      asset: prediction.asset,
      oracleId: prediction.oracleId,
      direction: prediction.prediction,
      betAmount: parseFloat(betAmount),
      confidence: prediction.confidence,
      currentPrice: prediction.currentPrice,
      targetPrice: prediction.targetPrice,
      timeframe: prediction.timeframe,
      expiresAt: new Date(Date.now() + parseInt(prediction.timeframe) * 60 * 1000).toISOString(),
      status: 'active' as const,
    }

    const existingBets = JSON.parse(localStorage.getItem('placedBets') || '[]')
    localStorage.setItem('placedBets', JSON.stringify([bet, ...existingBets]))
    
    // Simulate bet placement (in real app, this would interact with smart contract)
    setTimeout(() => {
      setPlacing(false)
      setSuccess(true)
      
      setTimeout(() => {
        setSuccess(false)
        onClose()
        // Redirect to My Bets page
        window.location.href = '/my-bets'
      }, 1500)
    }, 1500)
  }

  const potentialReturn = (parseFloat(betAmount) * (1 + prediction.confidence / 100)).toFixed(4)
  const priceChange = ((prediction.targetPrice - prediction.currentPrice) / prediction.currentPrice * 100).toFixed(2)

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
            <div className="glass-card max-w-md w-full p-6 relative">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header */}
              <h2 className="text-2xl font-bold gradient-text mb-6">Place Your Bet</h2>

              {/* Prediction Summary */}
              <div className="bg-gray-800/50 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-400">Asset</span>
                  <span className="font-bold">{prediction.asset}</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-400">Direction</span>
                  <div className={`flex items-center space-x-2 px-3 py-1 rounded ${
                    prediction.prediction === 'UP' 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {prediction.prediction === 'UP' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    <span className="font-bold">{prediction.prediction}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-400">AI Confidence</span>
                  <span className="font-bold text-primary-400">{prediction.confidence.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-400">Current Price</span>
                  <span className="font-semibold">${prediction.currentPrice.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Target Price</span>
                  <span className="font-semibold text-primary-400">${prediction.targetPrice.toFixed(2)}</span>
                </div>
              </div>

              {/* Bet Amount Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Bet Amount (ETH)
                </label>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  step="0.01"
                  min="0.01"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-primary-500 focus:outline-none text-white font-semibold text-lg"
                  placeholder="0.1"
                />
              </div>

              {/* Potential Return */}
              <div className="bg-primary-500/10 border border-primary-500/30 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Expected Change</span>
                  <span className={`font-bold ${parseFloat(priceChange) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {priceChange}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Potential Return</span>
                  <span className="font-bold text-primary-400">{potentialReturn} ETH</span>
                </div>
              </div>

              {/* Warning */}
              <div className="flex items-start space-x-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 mb-6">
                <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-gray-400">
                  This is a prediction market. Past performance doesn't guarantee future results. Only bet what you can afford to lose.
                </p>
              </div>

              {/* Action Buttons */}
              {success ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-green-500/20 border border-green-500 rounded-lg p-4 text-center"
                >
                  <p className="text-green-400 font-bold">✓ Bet Placed Successfully!</p>
                </motion.div>
              ) : (
                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onClose}
                    disabled={placing}
                    className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handlePlaceBet}
                    disabled={placing || parseFloat(betAmount) <= 0}
                    className="flex-1 py-3 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-primary-500/50 transition-all disabled:opacity-50"
                  >
                    {placing ? (
                      <span className="flex items-center justify-center">
                        <span className="animate-spin mr-2">⏳</span> Placing...
                      </span>
                    ) : connected ? (
                      'Confirm Bet'
                    ) : (
                      'Connect Wallet'
                    )}
                  </motion.button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
