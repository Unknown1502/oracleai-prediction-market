import Header from '@/components/Header'
import PerformanceMetrics from '@/components/PerformanceMetrics'
import { motion } from 'framer-motion'

export default function Analytics() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black text-white">
      <Header />
      <main className="pt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto px-4 py-12"
        >
          <h1 className="text-5xl font-bold gradient-text mb-4">Analytics Dashboard</h1>
          <p className="text-gray-400 text-xl mb-8">Real-time performance metrics and model accuracy tracking</p>
        </motion.div>
        <PerformanceMetrics />
      </main>
    </div>
  )
}
