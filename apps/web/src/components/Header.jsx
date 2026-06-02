import { Sparkles } from "lucide-react";

export default function Header() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-[#121212]/80 backdrop-blur-md border-b border-gray-200/20 dark:border-gray-800/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 lg:px-12 py-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6E37FF] to-[#B25CFF] flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <span
              className="text-black dark:text-white font-bold text-xl tracking-tight"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              PoseAI
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a
              href="#"
              className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
            >
              Generator
            </a>
            <a
              href="#"
              className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
            >
              Presets
            </a>
            <a
              href="#"
              className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
            >
              History
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <button className="px-4 py-2 text-sm font-semibold text-white bg-black dark:bg-white dark:text-black rounded-full hover:opacity-80 transition-opacity">
              Sign In
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
