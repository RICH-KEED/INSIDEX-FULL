import React from 'react';
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

export default function About() {
  const teamMembers = [
    {
      name: "Akash",
      role: "AI/ML Engineer",
      description: "Specializes in machine learning algorithms and AI model development for market anomaly detection."
    },
    {
      name: "Abhineet",
      role: "Data Engineer",
      description: "Expert in data pipelines, real-time processing, and scalable backend architecture."
    },
    {
      name: "Hemant",
      role: "Frontend Developer",
      description: "Creates beautiful, responsive user interfaces with modern web technologies."
    },
    {
      name: "Pritesh",
      role: "Full-Stack Developer",
      description: "Works across the entire stack, from APIs to user experience optimization."
    }
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 via-slate-900 to-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-16">
        <div className="max-w-6xl w-full mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-400 via-cyan-500 to-blue-600 bg-clip-text text-transparent">
                About insideX
              </span>
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              AI Assistant for Real-Time Market Intelligence
            </p>
          </div>
          
          {/* What is insideX */}
          <div className="bg-white/5 backdrop-blur-md rounded-3xl p-8 border border-white/10 mb-16 shadow-2xl">
            <h2 className="text-3xl font-bold mb-6 text-white">What is insideX AI Assistant?</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <p className="text-gray-300 leading-relaxed mb-4">
                  insideX is an advanced AI-powered market intelligence platform that revolutionizes how traders and investors analyze market data. Our cutting-edge algorithms detect insider trading patterns, market anomalies, and emerging trends in real-time.
                </p>
                <p className="text-gray-300 leading-relaxed">
                  Built with state-of-the-art machine learning technology, insideX processes vast amounts of market data to provide actionable insights that help you stay ahead of the market.
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl p-6 border border-blue-500/20">
                <h3 className="text-xl font-semibold text-blue-400 mb-4">Key Features</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>• Real-time anomaly detection</li>
                  <li>• AI-powered pattern recognition</li>
                  <li>• Advanced market sentiment analysis</li>
                  <li>• Insider trading pattern identification</li>
                  <li>• Live news and social media monitoring</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Team Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Our Team
              </span>
            </h2>
            <p className="text-gray-400 text-lg">The brilliant minds behind insideX AI Assistant</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <div 
                key={index} 
                className="group bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:border-cyan-400/50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-2"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
                  <span className="text-white font-bold text-xl">{member.name[0]}</span>
                </div>
                <h3 className="text-xl font-bold mb-2 text-white text-center">{member.name}</h3>
                <p className="text-cyan-400 mb-3 text-center font-medium">{member.role}</p>
                <p className="text-gray-300 text-sm text-center leading-relaxed">{member.description}</p>
              </div>
            ))}
          </div>

          {/* Mission Statement */}
          <div className="mt-16 text-center">
            <div className="bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 rounded-3xl p-12 border border-blue-500/20">
              <h3 className="text-3xl font-bold text-white mb-6">Our Mission</h3>
              <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
                To democratize access to advanced market intelligence by providing retail and institutional investors 
                with the same level of insight and analysis tools that were previously available only to major financial institutions.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}