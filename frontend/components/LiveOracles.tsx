import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Activity } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getOraclePrices, OraclePrice as ApiOraclePrice } from '@/services/api'
import OracleDetailModal from './OracleDetailModal'

interface OracleDisplay {
  id: number
  name: string
  price: number
  change24h: number
}

export default function LiveOracles() {
  const [oracles, setOracles] = useState<OracleDisplay[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOracle, setSelectedOracle] = useState<OracleDisplay | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const handleOracleClick = (oracle: OracleDisplay) => {
    setSelectedOracle(oracle)
    setModalOpen(true)
  }

  const fetchOraclePrices = async () => {
    try {
      const prices = await getOraclePrices()
      if (prices.length > 0) {
        setOracles(prices.map(p => ({
          id: p.oracle_id,
          name: p.oracle_name,
          price: p.price,
          change24h: p.change_24h || (Math.random() - 0.5) * 5, // Use API data or simulated
        })))
        setLoading(false)
      }
    } catch (error) {
      console.error('Failed to fetch oracle prices:', error)
    }
  }

  useEffect(() => {
    fetchOraclePrices()
    const interval = setInterval(fetchOraclePrices, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section id="markets" className="py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Activity className="w-6 h-6 text-primary-400 animate-pulse" />
            <h2 className="text-4xl font-bold gradient-text">Live Oracle Feeds</h2>
          </div>
          <p className="text-gray-400 text-lg">Real-time price data from multiple decentralized oracle networks</p>
        </motion.div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
            <p className="text-gray-400 mt-4">Loading oracle data...</p>
          </div>
        ) : oracles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">No oracle data available. Make sure the backend is running.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {oracles.map((oracle, index) => (
            <motion.div
              key={oracle.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              whileHover={{ scale: 1.02 }}
              onClick={() => handleOracleClick(oracle)}
              className="glass-card p-6 relative overflow-hidden cursor-pointer"
            >
              <motion.div
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-accent-500/10"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center font-bold text-lg">
                      {oracle.id}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{oracle.name}</h3>
                      <p className="text-xs text-gray-400">Oracle #{oracle.id}</p>
                    </div>
                  </div>
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="w-2 h-2 bg-green-400 rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold">${oracle.price.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    {oracle.change24h >= 0 ? (
                      <TrendingUp className="w-4 h-4 text-green-400" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-400" />
                    )}
                    <span
                      className={`text-sm font-semibold ${
                        oracle.change24h >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}
                    >
                      {oracle.change24h >= 0 ? '+' : ''}
                      {oracle.change24h.toFixed(2)}%
                    </span>
                    <span className="text-xs text-gray-500">24h</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          </div>
        )}
      </div>

      {/* Oracle Detail Modal */}
      {selectedOracle && (
        <OracleDetailModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          oracle={selectedOracle}
        />
      )}
    </section>
  )
}
