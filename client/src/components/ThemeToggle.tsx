import { Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="p-2 rounded-xl bg-card border border-border text-foreground hover:bg-primary/20 transition-colors flex items-center justify-center"
      aria-label="Toggle Theme"
    >
      {isDark ? <Sun className="w-5 h-5 text-[#C0AAEA]" /> : <Moon className="w-5 h-5 text-[#756BAA]" />}
    </button>
  );
}
