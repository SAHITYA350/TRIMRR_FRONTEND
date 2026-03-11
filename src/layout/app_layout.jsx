import Header from "@/components/header";
import { Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

const AppLayout = () => {
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScroll(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-white selection:bg-blue-500/30">
      <div className="fixed inset-0 -z-10 h-full w-full bg-slate-950 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]">
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-blue-500 opacity-20 blur-[100px]"></div>
      </div>

      <Header />

      <main className="flex-1 container pt-24 sm:pt-32 pb-10 bg-transparent">
        <Outlet />
      </main>

      <footer className="p-10 text-center bg-black/50 backdrop-blur-md mt-10 border-t border-white/10 text-gray-400">
        <p>© {new Date().getFullYear()} Trimrr • All Rights Reserved</p>
        <p className="text-sm mt-2">Made with 💗 by Sahitya Ghosh</p>
      </footer>

      {/* Scroll to Top */}
      {showScroll && (
        <Button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-50 h-12 w-12 rounded-full shadow-2xl bg-blue-600 hover:bg-blue-500 hover:scale-110 active:scale-90 transition-all duration-300"
          size="icon"
        >
          <ArrowUp size={24} />
        </Button>
      )}
    </div>
  );
};

export default AppLayout;
