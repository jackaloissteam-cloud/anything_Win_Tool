import Header from "../components/Header";
import PoseGenerator from "../components/PoseGenerator";
import Footer from "../components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] transition-colors">
      <Header />
      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        <PoseGenerator />
      </main>
      <Footer />
    </div>
  );
}
