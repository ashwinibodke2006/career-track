import { useState } from "react";
import { supabase } from "./supabaseClient";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setIsError(false);

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage(error.message);
        setIsError(true);
      } else {
        setMessage("Account created! Check your email or log in now.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setMessage(error.message);
        setIsError(true);
      }
    }

    setLoading(false);
  }

  return (
    <div style={styles.page}>
      <div style={styles.shell}>
        {/* Left Artistic Panel */}
        <div style={styles.artPanel}>
          <div style={styles.glowOne} />
          <div style={styles.glowTwo} />

          <div style={styles.brandRow}>
            <span style={styles.brandIcon}>C</span>
            <span style={styles.brandName}>CareerTrack</span>
          </div>

          <div style={styles.heroText}>
            <span style={styles.badge}>YOUR CAREER STUDIO</span>
            <h2 style={styles.heroTitle}>
              Turn every application into your next big chapter.
            </h2>
            <p style={styles.heroSub}>
              Organize roles, follow interview rounds, and keep your job search calm and clear.
            </p>
          </div>

          <div style={styles.miniCard}>
            <div style={styles.dotRow}>
              <span style={{ ...styles.dot, background: "#f59e0b" }} />
              <span style={{ ...styles.dot, background: "#10b981" }} />
              <span style={{ ...styles.dot, background: "#fb7185" }} />
            </div>
            <div style={styles.miniLine}>
              <strong>Applied</strong>
              <span>Track every role</span>
            </div>
            <div style={styles.miniLine}>
              <strong>Shortlisted</strong>
              <span>Never miss a follow-up</span>
            </div>
            <div style={styles.miniLine}>
              <strong>Interview</strong>
              <span>Stay calm &amp; prepared</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div style={styles.formPanel}>
          <h1 style={styles.title}>
            {isSignUp ? "Create your space" : "Welcome back"}
          </h1>
          <p style={styles.subtitle}>
            {isSignUp
              ? "Start your personalized CareerTrack workspace in seconds."
              : "Sign in to pick up right where you left off."}
          </p>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                style={styles.input}
              />
            </div>

            {message && (
              <div
                style={{
                  ...styles.message,
                  backgroundColor: isError ? "#fff1f2" : "#ecfdf5",
                  color: isError ? "#be123c" : "#047857",
                  borderColor: isError ? "#fecdd3" : "#a7f3d0",
                }}
              >
                {message}
              </div>
            )}

            <button type="submit" disabled={loading} style={styles.button}>
              {loading
                ? "Please wait..."
                : isSignUp
                ? "Create Account →"
                : "Log In →"}
            </button>
          </form>

          <div style={styles.footer}>
            <span>
              {isSignUp ? "Already have an account?" : "New to CareerTrack?"}
            </span>{" "}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setMessage("");
                setIsError(false);
              }}
              style={styles.linkButton}
            >
              {isSignUp ? "Log in" : "Create an account"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    background: "linear-gradient(135deg, #fdf6ec 0%, #f5ebe0 50%, #e6f2ef 100%)",
    fontFamily: "Inter, system-ui, -apple-system, sans-serif",
    boxSizing: "border-box",
  },
  shell: {
    width: "100%",
    maxWidth: "920px",
    display: "flex",
    flexWrap: "wrap",
    borderRadius: "24px",
    overflow: "hidden",
    backgroundColor: "#fffdf9",
    boxShadow: "0 24px 60px rgba(19, 78, 74, 0.14)",
    border: "1px solid rgba(19, 78, 74, 0.08)",
  },
  artPanel: {
    flex: "1 1 360px",
    position: "relative",
    overflow: "hidden",
    padding: "40px 36px",
    background: "linear-gradient(145deg, #0f766e 0%, #115e59 55%, #b45309 145%)",
    color: "#ffffff",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "28px",
  },
  glowOne: {
    position: "absolute",
    width: "240px",
    height: "240px",
    borderRadius: "50%",
    background: "rgba(251, 191, 36, 0.22)",
    top: "-70px",
    right: "-70px",
    pointerEvents: "none",
  },
  glowTwo: {
    position: "absolute",
    width: "180px",
    height: "180px",
    borderRadius: "50%",
    background: "rgba(45, 212, 191, 0.2)",
    bottom: "-50px",
    left: "-40px",
    pointerEvents: "none",
  },
  brandRow: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  brandIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "12px",
    backgroundColor: "#fef3c7",
    color: "#0f766e",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    fontSize: "20px",
  },
  brandName: {
    fontSize: "20px",
    fontWeight: "700",
    letterSpacing: "-0.02em",
  },
  heroText: {
    position: "relative",
  },
  badge: {
    display: "inline-block",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "0.08em",
    padding: "5px 10px",
    borderRadius: "999px",
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    color: "#fef3c7",
    marginBottom: "14px",
  },
  heroTitle: {
    fontSize: "28px",
    lineHeight: "1.2",
    fontWeight: "700",
    margin: "0 0 12px 0",
    letterSpacing: "-0.02em",
  },
  heroSub: {
    fontSize: "14px",
    lineHeight: "1.6",
    color: "rgba(255, 255, 255, 0.85)",
    margin: 0,
  },
  miniCard: {
    position: "relative",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    backdropFilter: "blur(8px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    borderRadius: "16px",
    padding: "16px 18px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  dotRow: {
    display: "flex",
    gap: "6px",
    marginBottom: "2px",
  },
  dot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },
  miniLine: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "13px",
    color: "rgba(255, 255, 255, 0.92)",
  },
  formPanel: {
    flex: "1 1 360px",
    padding: "48px 40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    backgroundColor: "#fffdf9",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#134e4a",
    margin: "0 0 8px 0",
    letterSpacing: "-0.02em",
  },
  subtitle: {
    fontSize: "14px",
    color: "#6b7280",
    margin: "0 0 28px 0",
    lineHeight: "1.5",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#1f2937",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: "12px",
    border: "1.5px solid #e5ddd3",
    fontSize: "14px",
    color: "#1f2937",
    backgroundColor: "#faf6f0",
    outline: "none",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "13px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg, #0f766e 0%, #0d9488 100%)",
    color: "#ffffff