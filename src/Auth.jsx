import { useState } from "react";
import { supabase } from "./supabaseClient";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      setMessage(error ? error.message : "Account created! You can log in now.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
    }

    setLoading(false);
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <form
        onSubmit={handleSubmit}
        style={{ width: "100%", maxWidth: "360px", padding: "24px", borderRadius: "12px", border: "1px solid #ddd" }}
      >
        <h2 style={{ marginBottom: "16px" }}>
          {isSignUp ? "Create CareerTrack Account" : "Log in to CareerTrack"}
        </h2>

        <label style={{ display: "block", marginBottom: "6px" }}>Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          style={{ width: "100%", padding: "10px", marginBottom: "12px", boxSizing: "border-box" }}
        />

        <label style={{ display: "block", marginBottom: "6px" }}>Password</label>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          style={{ width: "100%", padding: "10px", marginBottom: "16px", boxSizing: "border-box" }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{ width: "100%", padding: "10px", cursor: "pointer" }}
        >
          {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Log In"}
        </button>

        {message && <p style={{ marginTop: "12px", fontSize: "14px" }}>{message}</p>}

        <button
          type="button"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setMessage("");
          }}
          style={{ width: "100%", marginTop: "12px", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}
        >
          {isSignUp ? "Already have an account? Log in" : "New here? Create an account"}
        </button>
      </form>
    </div>
  );
}