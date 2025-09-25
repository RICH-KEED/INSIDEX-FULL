export default function Header() {
  return (
    <header className="sticky top-4 inset-x-0 z-50 w-full">
      <nav className="relative max-w-6xl w-full flex items-center justify-between py-4 px-6 mx-auto rounded-2xl bg-white/5 backdrop-blur-md shadow-2xl border border-white/10">
        
        {/* Logo */}
        <a
          href="/"
          className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-cyan-500 to-blue-600 bg-clip-text text-transparent hover:scale-105 transition-transform"
        >
          insideX
        </a>

        {/* Nav Links */}
        <div className="flex items-center gap-x-8">
          <a
            href="/about"
            className="text-gray-300 hover:text-white transition-colors font-medium"
          >
            About
          </a>
          
          <a
            href="/pricing"
            className="text-gray-300 hover:text-white transition-colors font-medium"
          >
            Pricing
          </a>

          {/* Chat Button */}
          <a
            href="/chat"
            className="group relative py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-cyan-500/25 transform hover:scale-105 hover:-translate-y-0.5"
          >
            <span className="relative z-10">Chat Now</span>
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-700 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        </div>
      </nav>
    </header>
  );
}