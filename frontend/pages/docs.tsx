import Header from '@/components/Header'
import { motion } from 'framer-motion'
import { BookOpen, FileText, Code, Cpu, Shield, Zap } from 'lucide-react'

export default function Docs() {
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
          <h1 className="text-5xl font-bold gradient-text mb-4">Documentation</h1>
          <p className="text-gray-400 text-xl mb-12">Complete guides and references for OracleAI platform</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <DocCard
              icon={BookOpen}
              title="Quick Start Guide"
              description="Get started with OracleAI in minutes. Learn how to connect your wallet and make your first prediction."
              gradient="from-blue-500 to-cyan-500"
            />
            <DocCard
              icon={FileText}
              title="API Documentation"
              description="Complete API reference for developers. Integrate OracleAI predictions into your applications."
              gradient="from-purple-500 to-pink-500"
            />
            <DocCard
              icon={Code}
              title="Smart Contracts"
              description="Explore our verified smart contracts on QIE Testnet. Open-source and fully auditable."
              gradient="from-green-500 to-emerald-500"
            />
            <DocCard
              icon={Cpu}
              title="AI Model Architecture"
              description="Deep dive into our LSTM neural network architecture and training methodology."
              gradient="from-orange-500 to-red-500"
            />
            <DocCard
              icon={Shield}
              title="Security & Audits"
              description="Learn about our security measures and view completed third-party audits."
              gradient="from-indigo-500 to-purple-500"
            />
            <DocCard
              icon={Zap}
              title="Oracle Integration"
              description="Guide to integrating multiple oracle networks for maximum data reliability."
              gradient="from-yellow-500 to-orange-500"
            />
          </div>

          {/* Additional Documentation Sections */}
          <div className="mt-16 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="glass-card p-8"
            >
              <h2 className="text-3xl font-bold mb-4">Architecture Overview</h2>
              <div className="text-gray-400 space-y-4">
                <p>
                  OracleAI combines cutting-edge AI technology with blockchain infrastructure to create 
                  the most accurate decentralized prediction market platform.
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>LSTM Neural Network with 121,153 trainable parameters</li>
                  <li>Multi-oracle aggregation from 7+ decentralized networks</li>
                  <li>Smart contracts deployed on QIE Testnet (Chain ID: 1983)</li>
                  <li>Real-time data processing with sub-second latency</li>
                  <li>Reputation-based validator rewards system</li>
                </ul>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="glass-card p-8"
            >
              <h2 className="text-3xl font-bold mb-4">API Endpoints</h2>
              <div className="space-y-4">
                <ApiEndpoint
                  method="GET"
                  endpoint="/oracles/prices"
                  description="Fetch current prices from all oracle networks"
                />
                <ApiEndpoint
                  method="POST"
                  endpoint="/predict"
                  description="Generate AI prediction for a specific oracle and time horizon"
                />
                <ApiEndpoint
                  method="GET"
                  endpoint="/health"
                  description="Check API and model health status"
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  )
}

function DocCard({ icon: Icon, title, description, gradient }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.03, y: -5 }}
      className="glass-card p-6 cursor-pointer"
    >
      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4`}>
        <Icon className="w-8 h-8 text-white" />
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
    </motion.div>
  )
}

function ApiEndpoint({ method, endpoint, description }: any) {
  const methodColors: any = {
    GET: 'text-green-400 bg-green-400/10 border-green-400',
    POST: 'text-blue-400 bg-blue-400/10 border-blue-400',
    PUT: 'text-yellow-400 bg-yellow-400/10 border-yellow-400',
    DELETE: 'text-red-400 bg-red-400/10 border-red-400',
  }

  return (
    <div className="flex items-start space-x-4 p-4 bg-gray-800/30 rounded-lg">
      <span className={`px-3 py-1 rounded border text-xs font-bold ${methodColors[method]}`}>
        {method}
      </span>
      <div className="flex-1">
        <code className="text-primary-400 font-mono text-sm">{endpoint}</code>
        <p className="text-gray-400 text-sm mt-1">{description}</p>
      </div>
    </div>
  )
}
