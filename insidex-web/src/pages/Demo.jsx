import React from 'react';
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import SimplifiedAIChat from "../components/demo/SimplifiedAIChat";

export default function Demo() {
  return (
    <div className="bg-gradient-to-br from-gray-900 via-slate-900 to-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-8">
            <span className="bg-gradient-to-r from-blue-400 via-cyan-500 to-blue-600 bg-clip-text text-transparent">
              Meet ARIA
            </span>
          </h1>
          <p className="text-center text-gray-400 mb-8 text-lg">
            Your AI Research & Intelligence Assistant for market analysis
          </p>
          {/* Chat Interface */}
          <div className="mb-12">
            <SimplifiedAIChat />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}