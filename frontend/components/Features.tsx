import { motion } from 'framer-motion'
import { Sparkles, Shield, Zap, Globe, Network, Brain } from 'lucide-react'

export default function Features() {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Predictions',
      description: 'Advanced LSTM neural networks trained on millions of data points for accurate market predictions.',
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      icon: Network,
      title: 'Multi-Oracle Integration',
      description: 'Aggregate data from 7+ decentralized oracle networks for maximum reliability and accuracy.',
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Shield,
      title: 'Blockchain Security',
      description: 'Smart contracts on QIE Testnet ensuring transparent, immutable, and secure transactions.',
      gradient: 'from-green-500 to-emerald-500',
    },
    {
      icon: Zap,
      title: 'Real-Time Processing',
      description: 'Sub-second latency for predictions with continuous model updates and live market data.',
      gradient: 'from-yellow-500 to-orange-500',
    },
    {
      icon: Globe,
      title: 'Decentralized Markets',
      description: 'Fully decentralized prediction markets with community governance and transparent operations.',
      gradient: 'from-red-500 to-rose-500',
    },
    {
      icon: Sparkles,
      title: 'Quantum-Inspired',
      description: 'Cutting-edge quantum-inspired algorithms for enhanced pattern recognition and prediction.',
      gradient: 'from-indigo-500 to-purple-500',
    },
  ]

  return (
    <section id="features" className="py-20 px-4 bg-gradient-to-b from-gray-900/50 to-transparent">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-bold gradient-text mb-6">Why Choose OracleAI?</h2>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            Combining artificial intelligence, blockchain technology, and decentralized oracles to revolutionize prediction markets
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.03, y: -5 }}
              className="glass-card p-8 relative overflow-hidden group"
            >
              {/* Gradient Background */}
              <motion.div
                className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
              />

              <div className="relative z-10">
                {/* Icon */}
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6`}
                >
                  <feature.icon className="w-8 h-8 text-white" />
                </motion.div>

                {/* Content */}
                <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.description}</p>

                {/* Hover Effect Line */}
                <motion.div
                  className={`h-1 bg-gradient-to-r ${feature.gradient} mt-6 rounded-full`}
                  initial={{ width: 0 }}
                  whileInView={{ width: '100%' }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
