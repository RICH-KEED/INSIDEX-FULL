import React, { useState } from 'react';
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { Check, Zap, Crown, Rocket } from 'lucide-react';

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(false);

  const plans = [
    {
      name: "Basic",
      icon: <Zap className="w-8 h-8" />,
      monthlyPrice: 29,
      yearlyPrice: 290,
      description: "Perfect for individual traders getting started",
      features: [
        "Real-time market alerts",
        "Basic anomaly detection",
        "5 stock watchlists",
        "Daily market reports",
        "Email support",
        "Mobile app access"
      ],
      buttonText: "Start Basic",
      popular: false,
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      name: "Pro",
      icon: <Crown className="w-8 h-8" />,
      monthlyPrice: 79,
      yearlyPrice: 790,
      description: "Advanced tools for serious investors",
      features: [
        "Everything in Basic",
        "Advanced AI analysis",
        "Unlimited watchlists",
        "Insider trading alerts",
        "Custom pattern detection",
        "Priority support",
        "API access",
        "Portfolio optimization"
      ],
      buttonText: "Go Pro",
      popular: true,
      gradient: "from-purple-500 to-pink-500"
    },
    {
      name: "Ultra",
      icon: <Rocket className="w-8 h-8" />,
      monthlyPrice: 149,
      yearlyPrice: 1490,
      description: "Enterprise-grade intelligence for institutions",
      features: [
        "Everything in Pro",
        "Real-time news sentiment",
        "Social media monitoring",
        "Custom ML models",
        "White-label solution",
        "Dedicated account manager",
        "Advanced API limits",
        "Custom integrations",
        "24/7 phone support"
      ],
      buttonText: "Get Ultra",
      popular: false,
      gradient: "from-orange-500 to-red-500"
    }
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 via-slate-900 to-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-16">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-400 via-cyan-500 to-blue-600 bg-clip-text text-transparent">
                Choose Your Plan
              </span>
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Unlock the power of insideX AI Assistant with plans designed for every type of investor
            </p>

            {/* Monthly/Yearly Toggle */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <span className={`text-lg font-medium ${!isYearly ? 'text-white' : 'text-gray-400'}`}>
                Monthly
              </span>
              <button
                onClick={() => setIsYearly(!isYearly)}
                className={`relative w-16 h-8 rounded-full transition-all duration-300 ${
                  isYearly ? 'bg-gradient-to-r from-cyan-500 to-blue-600' : 'bg-gray-600'
                }`}
              >
                <div
                  className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg transition-transform duration-300 ${
                    isYearly ? 'translate-x-9' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className={`text-lg font-medium ${isYearly ? 'text-white' : 'text-gray-400'}`}>
                Yearly
              </span>
              {isYearly && (
                <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full text-sm font-medium ml-2">
                  Save 17%
                </span>
              )}
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`relative bg-white/5 backdrop-blur-md rounded-3xl p-8 border transition-all duration-300 hover:-translate-y-2 ${
                  plan.popular
                    ? 'border-cyan-400/50 shadow-2xl shadow-cyan-500/20 scale-105'
                    : 'border-white/10 hover:border-cyan-400/30 shadow-xl hover:shadow-2xl hover:shadow-cyan-500/10'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}

                {/* Plan Header */}
                <div className="text-center mb-8">
                  <div className={`w-16 h-16 bg-gradient-to-r ${plan.gradient} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                    <div className="text-white">
                      {plan.icon}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-gray-400 text-sm">{plan.description}</p>
                </div>

                {/* Pricing */}
                <div className="text-center mb-8">
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-4xl font-bold text-white">
                      ${isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                    </span>
                    <span className="text-gray-400">
                      /{isYearly ? 'year' : 'month'}
                    </span>
                  </div>
                  {isYearly && (
                    <p className="text-green-400 text-sm mt-1">
                      ${Math.round((plan.monthlyPrice * 12 - plan.yearlyPrice) / 12)}/month saved
                    </p>
                  )}
                </div>

                {/* Features */}
                <div className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-3">
                      <div className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <button
                  className={`w-full py-4 px-6 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg ${
                    plan.popular
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white shadow-cyan-500/25'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-cyan-400/50'
                  }`}
                >
                  {plan.buttonText}
                </button>
              </div>
            ))}
          </div>

          {/* FAQ Section */}
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white mb-8">Frequently Asked Questions</h2>
            <div className="bg-white/5 backdrop-blur-md rounded-3xl p-8 border border-white/10 shadow-xl">
              <div className="grid md:grid-cols-2 gap-8 text-left">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">Can I change plans anytime?</h4>
                  <p className="text-gray-300 text-sm">Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.</p>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">Is there a free trial?</h4>
                  <p className="text-gray-300 text-sm">All plans come with a 14-day free trial. No credit card required to get started.</p>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">What payment methods do you accept?</h4>
                  <p className="text-gray-300 text-sm">We accept all major credit cards, PayPal, and wire transfers for enterprise accounts.</p>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">Do you offer refunds?</h4>
                  <p className="text-gray-300 text-sm">Yes, we offer a 30-day money-back guarantee if you're not satisfied with our service.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
} 