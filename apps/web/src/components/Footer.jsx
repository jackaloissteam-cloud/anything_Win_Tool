export default function Footer() {
  return (
    <footer className="w-full py-12 bg-gray-50 dark:bg-[#0F0F0F] border-t border-gray-100 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 font-medium text-sm">
              2026 © PoseAI Laboratory
            </span>
          </div>
          <div className="flex gap-8">
            <a
              href="#"
              className="text-sm font-medium text-gray-400 hover:text-black dark:hover:text-white transition-colors"
            >
              Privacy
            </a>
            <a
              href="#"
              className="text-sm font-medium text-gray-400 hover:text-black dark:hover:text-white transition-colors"
            >
              Terms
            </a>
            <a
              href="#"
              className="text-sm font-medium text-gray-400 hover:text-black dark:hover:text-white transition-colors"
            >
              Contact
            </a>
          </div>
          <div className="text-gray-400 text-sm font-medium">
            Built by Anything
          </div>
        </div>
      </div>
    </footer>
  );
}
