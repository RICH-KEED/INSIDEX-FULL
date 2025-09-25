import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, TrendingUp, Zap, Brain, Shield, Smartphone, Globe, Download } from 'lucide-react';

export default function Hero() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-gray-900 via-slate-900 to-black">
      {/* Animated Background */}
      <div className="absolute inset-0">
        {/* Moving gradient orbs */}
                 <motion.div
           className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl"
           animate={{
             x: mousePosition.x * 0.02,
             y: mousePosition.y * 0.02,
           }}
           transition={{ type: "spring", stiffness: 50, damping: 20 }}
         />
         <motion.div
           className="absolute top-3/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"
           animate={{
             x: -mousePosition.x * 0.03,
             y: -mousePosition.y * 0.03,
           }}
           transition={{ type: "spring", stiffness: 50, damping: 20 }}
         />
         <motion.div
           className="absolute top-1/2 left-1/2 w-96 h-96 bg-slate-500/8 rounded-full blur-3xl"
           animate={{
             x: mousePosition.x * 0.01,
             y: -mousePosition.y * 0.01,
           }}
           transition={{ type: "spring", stiffness: 50, damping: 20 }}
         />

        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)`,
            backgroundSize: '50px 50px'
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-center min-h-screen px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          {/* Main heading with typing effect */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h1 className="text-5xl sm:text-6xl lg:text-8xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-400 via-cyan-500 to-blue-600 bg-clip-text text-transparent">
                inside
              </span>
              <span className="text-white">X</span>
            </h1>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            className="text-xl sm:text-2xl lg:text-3xl text-gray-300 mb-8 max-w-4xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            AI-Powered Real-Time Market Intelligence
          </motion.p>

          <motion.p
            className="text-lg text-gray-400 mb-12 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            Detect insider trading patterns, analyze market anomalies, and get real-time insights 
            powered by advanced AI algorithms and live market data.
          </motion.p>

                     {/* Available On Section */}
           <motion.div
             className="mb-12"
             initial={{ opacity: 0, y: 30 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.8, delay: 0.8 }}
           >
             <p className="text-gray-400 mb-6 text-lg">Available on</p>
             <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
               {/* Web Version */}
               <a
                 href="/chat"
                 className="group relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-2xl shadow-2xl hover:shadow-cyan-500/25 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1"
               >
                 <span className="relative z-10 flex items-center gap-3">
                   <Globe className="w-5 h-5" />
                   Start on Web
                   <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                 </span>
                 <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
               </a>
               
               {/* Android App */}
               <button className="group relative px-8 py-4 border border-gray-500 text-gray-300 font-semibold rounded-2xl hover:border-cyan-400 hover:text-cyan-400 transition-all duration-300 backdrop-blur-sm bg-white/5 hover:bg-white/10">
                 <span className="flex items-center gap-3">
                   <Smartphone className="w-5 h-5" />
                   Download for Android
                   <Download className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
                 </span>
               </button>
             </div>
             
             {/* Secondary Action */}
             <div className="mt-6">
               <button className="text-gray-400 hover:text-gray-300 transition-colors duration-300 underline underline-offset-4">
                 Learn More About insideX
               </button>
             </div>
           </motion.div>

          {/* Feature highlights */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
          >
            <div className="group p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">AI-Powered</h3>
              <p className="text-gray-400">Advanced machine learning algorithms detect market patterns and anomalies.</p>
            </div>

                         <div className="group p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105">
               <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
                 <Zap className="w-6 h-6 text-white" />
               </div>
              <h3 className="text-xl font-semibold text-white mb-2">Real-Time</h3>
              <p className="text-gray-400">Get instant alerts and analysis as market conditions change.</p>
            </div>

                         <div className="group p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105">
               <div className="w-12 h-12 bg-gradient-to-r from-slate-500 to-gray-600 rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
                 <Shield className="w-6 h-6 text-white" />
               </div>
              <h3 className="text-xl font-semibold text-white mb-2">Secure</h3>
              <p className="text-gray-400">Enterprise-grade security with encrypted data transmission.</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Floating elements */}
      <motion.div
        className="absolute top-20 left-10 w-2 h-2 bg-cyan-400 rounded-full"
        animate={{
          y: [0, -20, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
             <motion.div
         className="absolute top-40 right-20 w-3 h-3 bg-cyan-400 rounded-full"
        animate={{
          y: [0, -30, 0],
          opacity: [0.3, 0.8, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
      />
      <motion.div
        className="absolute bottom-32 left-20 w-2 h-2 bg-blue-400 rounded-full"
        animate={{
          y: [0, -25, 0],
          opacity: [0.4, 0.9, 0.4],
        }}
        transition={{
          duration: 3.5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />
    </div>
  );
}