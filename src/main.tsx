import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import emailjs from "@emailjs/browser";

// Initialize EmailJS
const emailjsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
if (emailjsPublicKey) {
  emailjs.init(emailjsPublicKey);
  console.log("✅ EmailJS initialized");
} else {
  console.warn("⚠️ VITE_EMAILJS_PUBLIC_KEY not found in environment variables");
}

// Test Supabase connectivity
import { runSupabaseDiagnostics, logDiagnostics } from "./lib/supabaseDiagnostics";

const testSupabaseConnection = async () => {
  try {
    const results = await runSupabaseDiagnostics();
    logDiagnostics(results);
  } catch (err) {
    console.error("🔴 Diagnostics error:", err);
  }
};

testSupabaseConnection();

createRoot(document.getElementById("root")!).render(<App />);
