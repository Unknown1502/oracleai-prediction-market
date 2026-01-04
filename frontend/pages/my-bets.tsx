import Header from '@/components/Header'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Clock, Target, CheckCircle, XCircle, Loader, Info, ArrowRight } from 'lucide-react'
import { useState, useEffect } from 'react'

interface PlacedBet {
  id: string
  timestamp: string
  asset: string
  oracleId: number
  direction: 'UP' | 'DOWN'
  betAmount: number
  confidence: number
  currentPrice: number
  targetPrice: number
  timeframe: string
  expiresAt: string
  status: 'active' | 'won' | 'lost'
  finalPrice?: number
  profit?: number
}

export default function MyBets() {
  const [bets, setBets] = useState<PlacedBet[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')
  const [currentTime, setCurrentTime] = useState(Date.now())

  // Update current time every second for countdown
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    // Load bets from localStorage
    const loadAndUpdateBets = () => {
      const savedBets = localStorage.getItem('placedBets')
      if (savedBets) {
        const parsedBets = JSON.parse(savedBets)
        // Update bet statuses based on time
        const updatedBets = parsedBets.map((bet: PlacedBet) => {
          if (bet.status === 'active' && new Date(bet.expiresAt) < new Date()) {
            // Simulate bet resolution
            const random = Math.random()
            const won = random > 0.4 // 60% win rate for demo
            return {
              ...bet,
              status: won ? 'won' : 'lost',
              finalPrice: bet.targetPrice + (Math.random() - 0.5) * 10,
              profit: won ? bet.betAmount * 0.5 : -bet.betAmount,
            }
          }
          return bet
        })
        setBets(updatedBets)
        localStorage.setItem('placedBets', JSON.stringify(updatedBets))
      }
      setLoading(false)
    }

    loadAndUpdateBets()
    // Auto-refresh every 10 seconds to check for expired bets
    const interval = setInterval(loadAndUpdateBets, 10000)
    return () => clearInterval(interval)
  }, [])

  const filteredBets = bets.filter(bet => {
    if (filter === 'all') return true
    if (filter === 'active') return bet.status === 'active'
    if (filter === 'completed') return bet.status !== 'active'
    return true
  })

  const stats = {
    totalBets: bets.length,
    activeBets: bets.filter(b => b.status === 'active').length,
    wonBets: bets.filter(b => b.status === 'won').length,
    lostBets: bets.filter(b => b.status === 'lost').length,
    totalProfit: bets.reduce((sum, b) => sum + (b.profit || 0), 0),
  }

  const winRate = stats.totalBets > 0 ? ((stats.wonBets / (stats.wonBets + stats.lostBets)) * 100) : 0

  const getTimeRemaining = (expiresAt: string) => {
    const remaining = new Date(expiresAt).getTime() - currentTime
    if (remaining <= 0) return 'Resolving...'
    
    const minutes = Math.floor(remaining / 60000)
    const seconds = Math.floor((remaining % 60000) / 1000)
    
    if (minutes > 60) {
      const hours = Math.floor(minutes / 60)
      return `${hours}h ${minutes % 60}m remaining`
    }
    return `${minutes}m ${seconds}s remaining`
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black text-white">
      <Header />
      <main className="pt-20 px-4 pb-12">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h1 className="text-5xl font-bold gradient-text mb-4">My Predictions</h1>
            <p className="text-gray-400 text-xl">Track your active bets and betting history</p>
          </motion.div>

          {/* How It Works Info Box */}
          {bets.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-primary-500/10 border border-primary-500/30 rounded-lg p-6 mb-8"
            >
              <div className="flex items-start space-x-3">
                <Info className="w-6 h-6 text-primary-400 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-primary-400 mb-2">How Your Bets Work</h3>
                  <div className="space-y-2 text-gray-300 text-sm">
                    <div className="flex items-center space-x-2">
                      <ArrowRight className="w-4 h-4 text-primary-400" />
                      <span><strong>Active Bets:</strong> Wait for the prediction time to expire (shown in "Expires" field)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <ArrowRight className="w-4 h-4 text-primary-400" />
                      <span><strong>Auto-Resolution:</strong> Bets automatically resolve when time expires (refresh this page to see results)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <ArrowRight className="w-4 h-4 text-primary-400" />
                      <span><strong>Win/Loss:</strong> If price moves in predicted direction, you win! Otherwise you lose your bet amount</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <ArrowRight className="w-4 h-4 text-primary-400" />
                      <span><strong>Payouts:</strong> Winners receive their bet amount + profit (based on confidence level)</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-4"
            >
              <p className="text-gray-400 text-sm mb-1">Total Bets</p>
              <p className="text-2xl font-bold">{stats.totalBets}</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-4"
            >
              <p className="text-gray-400 text-sm mb-1">Active</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.activeBets}</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-4"
            >
              <p className="text-gray-400 text-sm mb-1">Won</p>
              <p className="text-2xl font-bold text-green-400">{stats.wonBets}</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-4"
            >
              <p className="text-gray-400 text-sm mb-1">Win Rate</p>
              <p className="text-2xl font-bold text-primary-400">{winRate.toFixed(1)}%</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-4"
            >
              <p className="text-gray-400 text-sm mb-1">Total P/L</p>
              <p className={`text-2xl font-bold ${stats.totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {stats.totalProfit >= 0 ? '+' : ''}{stats.totalProfit.toFixed(4)} ETH
              </p>
            </motion.div>
          </div>

          {/* Filters */}
          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setFilter('all')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                filter === 'all' ? 'bg-primary-500' : 'bg-gray-800 hover:bg-gray-700'
              }`}
            >
              All Bets
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                filter === 'active' ? 'bg-primary-500' : 'bg-gray-800 hover:bg-gray-700'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                filter === 'completed' ? 'bg-primary-500' : 'bg-gray-800 hover:bg-gray-700'
              }`}
            >
              Completed
            </button>
          </div>

          {/* Bets List */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
              <p className="text-gray-400 mt-4">Loading your bets...</p>
            </div>
          ) : filteredBets.length === 0 ? (
            <div className="text-center py-12 glass-card">
              <p className="text-gray-400 text-lg mb-4">
                {filter === 'all' ? 'No bets placed yet' : `No ${filter} bets`}
              </p>
              <p className="text-gray-500">Start by placing a prediction on the Predictions page!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBets.map((bet, index) => (
                <motion.div
                  key={bet.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="glass-card p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <h3 className="text-xl font-bold">{bet.asset}</h3>
                      <div className={`flex items-center space-x-2 px-3 py-1 rounded-lg ${
                        bet.direction === 'UP' 
                          ? 'bg-green-500/20 text-green-400 border border-green-500' 
                          : 'bg-red-500/20 text-red-400 border border-red-500'
                      }`}>
                        {bet.direction === 'UP' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span className="font-bold">{bet.direction}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {bet.status === 'active' && (
                        <div className="flex items-center space-x-2 text-yellow-400">
                          <Loader className="w-5 h-5 animate-spin" />
                          <span className="font-semibold">Active</span>
                        </div>
                      )}
                      {bet.status === 'won' && (
                        <div className="flex items-center space-x-2 text-green-400">
                          <CheckCircle className="w-5 h-5" />
                          <span className="font-semibold">Won</span>
                        </div>
                      )}
                      {bet.status === 'lost' && (
                        <div className="flex items-center space-x-2 text-red-400">
                          <XCircle className="w-5 h-5" />
                          <span className="font-semibold">Lost</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Bet Amount</p>
                      <p className="font-bold">{bet.betAmount} ETH</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Entry Price</p>
                      <p className="font-semibold">${bet.currentPrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Target Price</p>
                      <p className="font-semibold text-primary-400">${bet.targetPrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Confidence</p>
                      <p className="font-semibold">{bet.confidence.toFixed(1)}%</p>
                    </div>
                  </div>

                  {bet.status !== 'active' && (
                    <div className="bg-gray-800/50 rounded-lg p-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-gray-400 text-sm mb-1">Final Price</p>
                          <p className="font-semibold">${bet.finalPrice?.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-sm mb-1">Profit/Loss</p>
                          <p className={`font-bold text-lg ${bet.profit! >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {bet.profit! >= 0 ? '+' : ''}{bet.profit?.toFixed(4)} ETH
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-800">
                    <div className="flex items-center space-x-2 text-gray-400 text-sm">
                      <Clock className="w-4 h-4" />
                      <span>Placed {new Date(bet.timestamp).toLocaleString()}</span>
                    </div>
                    {bet.status === 'active' && (
                      <div className="text-sm font-semibold text-yellow-400 animate-pulse">
                        ⏱️ {getTimeRemaining(bet.expiresAt)}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
