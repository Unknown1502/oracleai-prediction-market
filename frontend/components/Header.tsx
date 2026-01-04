import { motion } from 'framer-motion'
import { Wallet, Activity, Zap } from 'lucide-react'
import { useWallet } from '@/hooks/useWallet'
import Link from 'next/link'

export default function Header() {
  const { address, connected, connectWallet, disconnectWallet, loading, mounted } = useWallet()

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  // Don't render wallet button until mounted (client-side only)
  if (!mounted) {
    return (
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-opacity-80 bg-gray-900 border-b border-gray-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3 cursor-pointer"
            >
              <div className="relative">
                <Zap className="w-8 h-8 text-primary-400" />
                <motion.div
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 rounded-full bg-primary-400 blur-md"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">OracleAI</h1>
                <p className="text-xs text-gray-400">Quantum Prediction Markets</p>
              </div>
            </motion.div>
            <div className="w-32 h-10"></div>
          </div>
        </div>
      </motion.header>
    )
  }

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-opacity-80 bg-gray-900 border-b border-gray-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3 cursor-pointer"
            >
              <div className="relative">
                <Zap className="w-8 h-8 text-primary-400" />
                <motion.div
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 rounded-full bg-primary-400 blur-md"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">OracleAI</h1>
                <p className="text-xs text-gray-400">Quantum Prediction Markets</p>
              </div>
            </motion.div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <NavLink href="/markets" icon={<Activity className="w-4 h-4" />}>
              Markets
            </NavLink>
            <NavLink href="/predictions">Predictions</NavLink>
            <NavLink href="/analytics">Analytics</NavLink>
            <NavLink href="/my-bets">My Bets</NavLink>
            <NavLink href="/docs">Docs</NavLink>
          </nav>

          {/* Wallet Connection */}
          <div className="flex items-center space-x-4">
            {connected ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center space-x-3"
              >
                <div className="glass-card px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-sm font-medium">{formatAddress(address!)}</span>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={disconnectWallet}
                  className="px-4 py-2 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg text-sm font-medium hover:bg-opacity-30 transition-all"
                >
                  Disconnect
                </motion.button>
              </motion.div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={connectWallet}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg font-semibold shadow-lg hover:shadow-primary-500/50 transition-all disabled:opacity-50"
              >
                <Wallet className="w-5 h-5" />
                <span>{loading ? 'Connecting...' : 'Connect Wallet'}</span>
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  )
}

function NavLink({ href, children, icon }: { href: string; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <Link href={href}>
      <motion.div
        whileHover={{ y: -2 }}
        className="flex items-center space-x-1 text-sm font-medium text-gray-300 hover:text-white transition-colors cursor-pointer"
      >
        {icon}
        <span>{children}</span>
      </motion.div>
    </Link>
  )
}
