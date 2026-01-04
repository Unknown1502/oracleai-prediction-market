import { motion } from 'framer-motion'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { BarChart3, TrendingUp, Percent, Clock } from 'lucide-react'

const performanceData = [
  { time: '00:00', accuracy: 87, predictions: 142 },
  { time: '04:00', accuracy: 89, predictions: 156 },
  { time: '08:00', accuracy: 91, predictions: 178 },
  { time: '12:00', accuracy: 88, predictions: 165 },
  { time: '16:00', accuracy: 92, predictions: 189 },
  { time: '20:00', accuracy: 90, predictions: 172 },
  { time: '24:00', accuracy: 93, predictions: 201 },
]

export default function PerformanceMetrics() {
  const stats = [
    { label: 'Model Accuracy', value: '92.3%', icon: TrendingUp, color: 'text-green-400' },
    { label: 'Avg Confidence', value: '87.5%', icon: Percent, color: 'text-blue-400' },
    { label: 'Predictions/Day', value: '1,203', icon: BarChart3, color: 'text-purple-400' },
    { label: 'Avg Response', value: '124ms', icon: Clock, color: 'text-yellow-400' },
  ]

  return (
    <section id="analytics" className="py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold gradient-text mb-4">Performance Analytics</h2>
          <p className="text-gray-400 text-lg">Real-time monitoring of our AI prediction engine</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              className="glass-card p-6"
            >
              <div className="flex items-center space-x-3 mb-3">
                <div className={`p-2 rounded-lg bg-gray-800 ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <span className="text-sm text-gray-400">{stat.label}</span>
              </div>
              <div className="text-3xl font-bold">{stat.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Accuracy Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card p-6"
          >
            <h3 className="text-xl font-bold mb-6">Model Accuracy (24h)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="time" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" domain={[80, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="accuracy" stroke="#0ea5e9" fillOpacity={1} fill="url(#accuracyGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Predictions Volume Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card p-6"
          >
            <h3 className="text-xl font-bold mb-6">Prediction Volume (24h)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="time" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                />
                <Line type="monotone" dataKey="predictions" stroke="#d946ef" strokeWidth={2} dot={{ fill: '#d946ef' }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
