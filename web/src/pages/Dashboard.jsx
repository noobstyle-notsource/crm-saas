import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, TrendingUp, Users, Award, Clock, ArrowUpRight, Calendar, Target, Activity } from 'lucide-react';
import api from '../lib/api.js';

const STAGES = ['Prospect', 'Qualified', 'Proposal', 'Won', 'Lost'];
const STAGE_COLORS = {
  Prospect: 'bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-300 border-blue-500/30',
  Qualified: 'bg-gradient-to-r from-violet-500/20 to-violet-600/20 text-violet-300 border-violet-500/30',
  Proposal: 'bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-300 border-amber-500/30',
  Won: 'bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 text-emerald-300 border-emerald-500/30',
  Lost: 'bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300 border-red-500/30',
};

const STAGE_GRADIENTS = {
  Prospect: 'from-blue-500 to-blue-600',
  Qualified: 'from-violet-500 to-violet-600',
  Proposal: 'from-amber-500 to-amber-600',
  Won: 'from-emerald-500 to-emerald-600',
  Lost: 'from-red-500 to-red-600',
};

function StatCard({ label, value, icon: Icon, color, delay, trend }) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -5, scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="glass-card p-6 relative overflow-hidden group cursor-pointer"
    >
      {/* Animated background gradient */}
      <motion.div 
        className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
        animate={{
          opacity: isHovered ? 0.15 : 0,
        }}
      />
      
      {/* Floating orb */}
      <motion.div 
        className={`absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br ${color} blur-3xl opacity-0`}
        animate={{
          opacity: isHovered ? 0.3 : 0.1,
          scale: isHovered ? 1.2 : 1,
        }}
        transition={{ duration: 0.5 }}
      />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <motion.div 
            className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 group-hover:border-emerald-500/30 transition-all duration-300"
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            <Icon size={22} className="text-slate-300 group-hover:text-emerald-400 transition-colors" />
          </motion.div>
          
          {trend && (
            <motion.div 
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${
                trend > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
              }`}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: delay + 0.2 }}
            >
              <ArrowUpRight size={12} className={trend > 0 ? '' : 'rotate-180'} />
              {Math.abs(trend)}%
            </motion.div>
          )}
        </div>
        
        <motion.p 
          className="text-slate-400 text-sm mb-2 font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.1 }}
        >
          {label}
        </motion.p>
        
        <motion.div 
          className="flex items-baseline gap-2"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: delay + 0.2 }}
        >
          <p className="text-3xl font-bold text-white">{value}</p>
          {label.includes('дүн') && (
            <span className="text-slate-500 text-sm font-medium">USD</span>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Add timeout to prevent slow loading
    const timeout = setTimeout(() => {
      setLoading(false);
      setData({ wonAmount: 0, conversionRate: 0, totalDeals: 0, wonCount: 0, upcomingDeals: [], pipelineBreakdown: [] });
    }, 2000); // 2 second timeout

    api.get('/dashboard')
      .then(r => {
        clearTimeout(timeout);
        setData(r.data);
        setLoading(false);
      })
      .catch(() => {
        clearTimeout(timeout);
        setData({ wonAmount: 0, conversionRate: 0, totalDeals: 0, wonCount: 0, upcomingDeals: [], pipelineBreakdown: [] });
        setLoading(false);
      });

    return () => clearTimeout(timeout);
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="space-y-4">
          <motion.div 
            className="h-8 bg-slate-800/40 rounded-xl animate-pulse"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
          <motion.div 
            className="h-4 bg-slate-800/30 rounded-lg w-96 animate-pulse"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1,2,3,4].map(i => (
            <motion.div
              key={i}
              className="glass-card p-6 h-32 animate-pulse"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <motion.div 
        className="space-y-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold text-white bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="text-slate-400 text-sm font-medium">Танай pipeline болон deal-уудын хураангуй</p>
      </motion.div>

      {/* Enhanced Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Нийт Won дүн" 
          value={`$${(data.wonAmount || 0).toLocaleString()}`} 
          icon={DollarSign} 
          color="from-emerald-500 to-teal-600" 
          delay={0}
          trend={12}
        />
        <StatCard 
          label="Conversion Rate" 
          value={`${data.conversionRate}%`} 
          icon={TrendingUp} 
          color="from-blue-500 to-indigo-600" 
          delay={0.1}
          trend={8}
        />
        <StatCard 
          label="Нийт Deal" 
          value={data.totalDeals} 
          icon={Target} 
          color="from-violet-500 to-purple-600" 
          delay={0.2}
          trend={-3}
        />
        <StatCard 
          label="Won Deal" 
          value={data.wonCount} 
          icon={Award} 
          color="from-amber-500 to-orange-600" 
          delay={0.3}
          trend={15}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enhanced Pipeline Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6 space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/20">
                <TrendingUp size={18} className="text-emerald-400" />
              </div>
              Pipeline Breakdown
            </h2>
            <div className="text-xs text-slate-500 font-medium">
              Нийт {data.totalDeals} deal
            </div>
          </div>
          
          <div className="space-y-4">
            {STAGES.map((stage, index) => {
              const item = data.pipelineBreakdown?.find(b => b.stage === stage);
              const count = item?._count?.stage || 0;
              const total = data.totalDeals || 1;
              const pct = Math.round((count / total) * 100);
              
              return (
                <motion.div 
                  key={stage} 
                  className="space-y-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`status-badge ${STAGE_COLORS[stage]}`}>
                        {stage}
                      </div>
                      <span className="text-slate-400 text-sm font-medium">
                        {count} deal
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-white text-sm font-semibold">
                        ${(item?._sum?.value || 0).toLocaleString()}
                      </div>
                      <div className="text-slate-500 text-xs">
                        {pct}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="relative h-2 bg-slate-800/60 rounded-full overflow-hidden">
                    <motion.div 
                      className={`h-full bg-gradient-to-r ${STAGE_GRADIENTS[stage]} rounded-full relative`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.6 + index * 0.1, duration: 0.8, ease: "easeOut" }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
                    </motion.div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Enhanced Upcoming Deadlines */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6 space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/20">
                <Clock size={18} className="text-amber-400" />
              </div>
              7 хоногийн deadline
            </h2>
            <div className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Calendar size={12} />
              Ойр хугацаа
            </div>
          </div>
          
          <AnimatePresence>
            {data.upcomingDeals?.length === 0 ? (
              <motion.div 
                className="text-center py-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800/40 flex items-center justify-center">
                  <Clock size={24} className="text-slate-600" />
                </div>
                <p className="text-slate-500 text-sm font-medium">Ойрын хугацаанд deadline байхгүй</p>
                <p className="text-slate-600 text-xs mt-1">Бүх deal таны хуваарийн дагуу байна</p>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {data.upcomingDeals?.map((deal, index) => (
                  <motion.div 
                    key={deal.id} 
                    className="group p-4 rounded-xl bg-slate-800/30 border border-slate-700/30 hover:border-emerald-500/30 transition-all duration-300 cursor-pointer"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    whileHover={{ x: 5, backgroundColor: 'rgba(16, 185, 129, 0.05)' }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-white text-sm font-semibold mb-1 group-hover:text-emerald-400 transition-colors">
                          {deal.title}
                        </p>
                        <div className="flex items-center gap-2 text-slate-400 text-xs">
                          <Users size={12} />
                          <span>{deal.contact?.name}</span>
                          {deal.contact?.company && (
                            <>
                              <span>•</span>
                              <span>{deal.contact.company}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <div className="flex items-center gap-1 text-emerald-400 text-sm font-semibold mb-1">
                          <DollarSign size={12} />
                          {deal.value.toLocaleString()}
                        </div>
                        <div className="flex items-center gap-1 text-slate-500 text-xs">
                          <Calendar size={10} />
                          {new Date(deal.expectedCloseDate).toLocaleDateString('mn-MN', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
