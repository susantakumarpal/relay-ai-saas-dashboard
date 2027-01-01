"use client";
import { useEffect } from "react";
export default function Theme() {
  useEffect(() => {
    document.documentElement.classList.toggle(
      "night",
      localStorage.getItem("theme") === "night",
    );
  }, []);
  return null;
}
