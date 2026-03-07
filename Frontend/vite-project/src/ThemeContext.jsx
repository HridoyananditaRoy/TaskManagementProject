// ThemeContext.js
import React, { createContext, useContext, useState, useEffect } from "react";

// 1️⃣ Create context
export const ThemeContext = createContext(null);

// 2️⃣ Provider component
export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("darkMode") === "true"
  );

  const toggleTheme = () => {
    setDarkMode(prev => {
      localStorage.setItem("darkMode", !prev);
      return !prev;
    });
  };

  // Optional: add/remove 'dark' class on <html>
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// 3️⃣ Hook to consume context anywhere
export const useTheme = () => {
  return useContext(ThemeContext);
};