import Header from '@/components/Header'
import Hero from '@/components/Hero'
import LiveOracles from '@/components/LiveOracles'
import AIPredictions from '@/components/AIPredictions'
import Features from '@/components/Features'
import PerformanceMetrics from '@/components/PerformanceMetrics'
import { motion } from 'framer-motion'
import { Github, Twitter, MessageCircle, BookOpen, FileText, Code } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black text-white">
      <Header />
      <main>
        <Hero />
        <LiveOracles />
        <AIPredictions />
        <Features />
        <PerformanceMetrics />
        <DocsSection />
      </main>
      <Footer />
    </div>
  )
}

function DocsSection() {
  const docs = [
    {
      icon: BookOpen,
      title: 'Quick Start Guide',
      description: 'Get started with OracleAI in minutes. Learn how to connect your wallet and make your first prediction.',
    },
    {
      icon: FileText,
      title: 'API Documentation',
      description: 'Complete API reference for developers. Integrate OracleAI predictions into your applications.',
    },
    {
      icon: Code,
      title: 'Smart Contracts',
      description: 'Explore our verified smart contracts on QIE Testnet. Open-source and fully auditable.',
    },
  ]

  return (
    <section id="docs" className="py-20 px-4 bg-gradient-to-b from-transparent to-gray-900/50">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-bold gradient-text mb-6">Documentation</h2>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            Everything you need to get started with OracleAI prediction markets
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {docs.map((doc, index) => (
            <motion.div
              key={doc.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.03, y: -5 }}
              className="glass-card p-8 cursor-pointer"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-6">
                <doc.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3">{doc.title}</h3>
              <p className="text-gray-400 leading-relaxed mb-6">{doc.description}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="text-primary-400 font-semibold flex items-center space-x-2"
              >
                <span>Learn More</span>
                <span>→</span>
              </motion.button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-gray-800 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-2xl font-bold gradient-text mb-4">OracleAI</h3>
            <p className="text-gray-400 mb-6 max-w-md">
              Revolutionizing prediction markets with AI-powered insights and decentralized oracle networks.
            </p>
            <div className="flex items-center space-x-4">
              <motion.a
                whileHover={{ scale: 1.1 }}
                href="#"
                className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-500 transition-colors"
              >
                <Github className="w-5 h-5" />
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.1 }}
                href="#"
                className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-500 transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.1 }}
                href="#"
                className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-500 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
              </motion.a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold mb-4">Platform</h4>
            <ul className="space-y-2">
              <li><a href="#markets" className="text-gray-400 hover:text-white transition-colors">Markets</a></li>
              <li><a href="#predictions" className="text-gray-400 hover:text-white transition-colors">Predictions</a></li>
              <li><a href="#analytics" className="text-gray-400 hover:text-white transition-colors">Analytics</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Staking</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-bold mb-4">Resources</h4>
            <ul className="space-y-2">
              <li><a href="#docs" className="text-gray-400 hover:text-white transition-colors">Documentation</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">API</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Whitepaper</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">GitHub</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="text-gray-400 text-sm mb-4 md:mb-0">
            © 2026 OracleAI. All rights reserved.
          </p>
          <div className="flex items-center space-x-6 text-sm">
            <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
