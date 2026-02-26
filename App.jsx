import { useState, useEffect } from "react";

// ── Mock credentials (ES6 destructuring used throughout) ──────────────────
const MOCK_USERS = [
  { email: "admin@skyline.io", password: "skyline2025", role: "Administrator", dept: "Platform" },
  { email: "dev@skyline.io",   password: "devpass123",  role: "Developer",     dept: "Engineering" },
];

// ── Reusable Input Component ──────────────────────────────────────────────
const InputField = ({ label, type, value, onChange, error, placeholder, icon }) => {
  const [focused, setFocused] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const resolvedType = type === "password" && showPass ? "text" : type;

  return (
    <div style={{ marginBottom: "20px", position: "relative" }}>
      <label style={{
        display: "block",
        fontSize: "11px",
        fontFamily: "'Space Mono', monospace",
        letterSpacing: "0.15em",
        color: error ? "#ff6b6b" : focused ? "#00e5cc" : "#6b7fa3",
        marginBottom: "8px",
        textTransform: "uppercase",
        transition: "color 0.2s",
      }}>
        {label}
      </label>

      <div style={{ position: "relative" }}>
        {/* Left accent bar */}
        <div style={{
          position: "absolute",
          left: 0, top: 0, bottom: 0,
          width: "3px",
          background: error ? "#ff6b6b" : focused ? "#00e5cc" : "#1e2d4a",
          borderRadius: "2px 0 0 2px",
          transition: "background 0.2s",
        }} />

        <input
          type={resolvedType}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          style={{
            width: "100%",
            padding: "14px 16px 14px 20px",
            background: focused ? "rgba(0, 229, 204, 0.04)" : "rgba(255,255,255,0.03)",
            border: `1px solid ${error ? "#ff6b6b44" : focused ? "#00e5cc44" : "#1e2d4a"}`,
            borderLeft: "none",
            borderRadius: "0 6px 6px 0",
            color: "#e8edf5",
            fontFamily: "'Space Mono', monospace",
            fontSize: "13px",
            outline: "none",
            boxSizing: "border-box",
            transition: "all 0.2s",
            // className equivalent via template-literal logic for dynamic styling
            boxShadow: focused
              ? `0 0 0 1px ${error ? "#ff6b6b22" : "#00e5cc22"}, inset 0 1px 0 rgba(255,255,255,0.03)`
              : "none",
          }}
        />

        {/* Show/hide for password */}
        {type === "password" && (
          <button
            type="button"
            onClick={() => setShowPass(p => !p)}
            style={{
              position: "absolute", right: "12px", top: "50%",
              transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer",
              color: focused ? "#00e5cc" : "#3d5278",
              fontSize: "18px", padding: "4px",
              transition: "color 0.2s",
            }}
          >
            {showPass ? "◉" : "○"}
          </button>
        )}
      </div>

      {/* Error message — template literal */}
      {error && (
        <p style={{
          margin: "6px 0 0 20px",
          fontSize: "11px",
          color: "#ff6b6b",
          fontFamily: "'Space Mono', monospace",
        }}>
          ⚠ {error}
        </p>
      )}
    </div>
  );
};

// ── Reusable Button Component ─────────────────────────────────────────────
const Button = ({ children, onClick, loading, type = "button", variant = "primary" }) => {
  const [hovered, setHovered] = useState(false);

  const styles = {
    primary: {
      background: hovered
        ? "linear-gradient(135deg, #00e5cc, #00b4ff)"
        : "linear-gradient(135deg, #00c9b1, #0099e6)",
      color: "#020d1a",
      border: "none",
    },
    ghost: {
      background: hovered ? "rgba(0,229,204,0.08)" : "transparent",
      color: hovered ? "#00e5cc" : "#6b7fa3",
      border: "1px solid #1e2d4a",
    }
  };

  return (
    <button
      type={type}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={loading}
      style={{
        width: "100%",
        padding: "14px",
        borderRadius: "6px",
        fontFamily: "'Space Mono', monospace",
        fontSize: "12px",
        fontWeight: "700",
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        cursor: loading ? "not-allowed" : "pointer",
        opacity: loading ? 0.7 : 1,
        transition: "all 0.2s",
        boxShadow: variant === "primary" && !loading
          ? (hovered ? "0 0 30px rgba(0,229,204,0.4)" : "0 0 15px rgba(0,229,204,0.15)")
          : "none",
        ...styles[variant],
      }}
    >
      {loading ? "AUTHENTICATING..." : children}
    </button>
  );
};

// ── Stat Card for Dashboard ───────────────────────────────────────────────
const StatCard = ({ label, value, delta, color = "#00e5cc" }) => (
  <div style={{
    background: "rgba(255,255,255,0.02)",
    border: "1px solid #1e2d4a",
    borderTop: `2px solid ${color}`,
    borderRadius: "8px",
    padding: "20px",
    flex: 1,
  }}>
    <p style={{ margin: 0, fontSize: "10px", letterSpacing: "0.15em", color: "#6b7fa3",
      fontFamily: "'Space Mono', monospace", textTransform: "uppercase" }}>{label}</p>
    <p style={{ margin: "10px 0 4px", fontSize: "28px", fontFamily: "'Bebas Neue', cursive",
      color: "#e8edf5", letterSpacing: "0.05em" }}>{value}</p>
    <p style={{ margin: 0, fontSize: "11px", color, fontFamily: "'Space Mono', monospace" }}>{delta}</p>
  </div>
);

// ── Dashboard Component (shown after login) ───────────────────────────────
const Dashboard = ({ user, onLogout }) => {
  const { email, role, dept } = user; // ES6 destructuring
  const username = email.split("@")[0];
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = time.toLocaleTimeString("en-US", { hour12: false });
  const dateStr = time.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  return (
    <div style={{
      minHeight: "100vh",
      background: "#020d1a",
      fontFamily: "'Space Mono', monospace",
      animation: "fadeIn 0.5s ease",
    }}>
      {/* Top nav */}
      <nav style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 40px",
        borderBottom: "1px solid #1e2d4a",
        background: "rgba(2,13,26,0.95)",
        backdropFilter: "blur(10px)",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "32px", height: "32px",
            background: "linear-gradient(135deg, #00e5cc, #0099e6)",
            borderRadius: "6px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "16px", fontWeight: "900", color: "#020d1a",
          }}>S</div>
          <span style={{ color: "#e8edf5", fontSize: "13px", letterSpacing: "0.1em" }}>SKYLINE ANALYTICS</span>
          <span style={{
            fontSize: "9px", padding: "2px 8px", borderRadius: "20px",
            background: "rgba(0,229,204,0.1)", color: "#00e5cc",
            border: "1px solid rgba(0,229,204,0.2)", letterSpacing: "0.1em",
          }}>LIVE</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontSize: "13px", color: "#00e5cc" }}>{timeStr}</p>
            <p style={{ margin: 0, fontSize: "10px", color: "#3d5278" }}>{dateStr}</p>
          </div>
          <div style={{
            width: "1px", height: "32px", background: "#1e2d4a",
          }} />
          {/* Template literal for welcome */}
          <div>
            <p style={{ margin: 0, fontSize: "11px", color: "#e8edf5" }}>
              {`${username.toUpperCase()}`}
            </p>
            <p style={{ margin: 0, fontSize: "10px", color: "#3d5278" }}>{role} · {dept}</p>
          </div>
          <button
            onClick={onLogout}
            style={{
              background: "none", border: "1px solid #1e2d4a",
              color: "#6b7fa3", padding: "6px 14px", borderRadius: "4px",
              cursor: "pointer", fontSize: "10px", fontFamily: "'Space Mono', monospace",
              letterSpacing: "0.1em", textTransform: "uppercase",
              transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.target.style.color = "#ff6b6b"; e.target.style.borderColor = "#ff6b6b44"; }}
            onMouseLeave={e => { e.target.style.color = "#6b7fa3"; e.target.style.borderColor = "#1e2d4a"; }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main content */}
      <main style={{ padding: "40px", maxWidth: "1100px", margin: "0 auto" }}>
        {/* Welcome banner */}
        <div style={{
          background: "linear-gradient(135deg, rgba(0,229,204,0.06), rgba(0,153,230,0.06))",
          border: "1px solid rgba(0,229,204,0.15)",
          borderRadius: "12px",
          padding: "28px 36px",
          marginBottom: "32px",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* Decorative corner */}
          <div style={{
            position: "absolute", top: 0, right: 0,
            width: "200px", height: "200px",
            background: "radial-gradient(circle at top right, rgba(0,229,204,0.08), transparent 70%)",
          }} />
          <p style={{ margin: "0 0 4px", fontSize: "11px", color: "#00e5cc", letterSpacing: "0.2em" }}>
            ACCESS GRANTED
          </p>
          {/* Template literal in JSX */}
          <h1 style={{ margin: "0 0 8px", fontFamily: "'Bebas Neue', cursive",
            fontSize: "42px", color: "#e8edf5", letterSpacing: "0.05em", fontWeight: 400 }}>
            {`Welcome back, ${username}.`}
          </h1>
          <p style={{ margin: 0, fontSize: "12px", color: "#3d5278" }}>
            {`Logged in as ${role} — ${dept} Department. Your session is active and secure.`}
          </p>
        </div>

        {/* Stats grid */}
        <div style={{ display: "flex", gap: "16px", marginBottom: "32px", flexWrap: "wrap" }}>
          <StatCard label="Active Users" value="14,392" delta="↑ 8.2% this week" color="#00e5cc" />
          <StatCard label="API Calls Today" value="2.4M" delta="↑ 12% vs yesterday" color="#0099e6" />
          <StatCard label="Uptime" value="99.97%" delta="Last 30 days" color="#00e5cc" />
          <StatCard label="Incidents" value="0" delta="All systems nominal" color="#4caf50" />
        </div>

        {/* Activity feed */}
        <div style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid #1e2d4a",
          borderRadius: "8px",
          overflow: "hidden",
        }}>
          <div style={{
            padding: "16px 24px",
            borderBottom: "1px solid #1e2d4a",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <span style={{ fontSize: "11px", letterSpacing: "0.15em", color: "#6b7fa3" }}>RECENT ACTIVITY</span>
            <span style={{
              fontSize: "9px", padding: "3px 10px", borderRadius: "20px",
              background: "rgba(0,229,204,0.08)", color: "#00e5cc",
              border: "1px solid rgba(0,229,204,0.15)",
            }}>LIVE FEED</span>
          </div>
          {[
            { time: "09:42:11", event: "Dashboard accessed", user: username, status: "ok" },
            { time: "09:40:03", event: "Report generated: Q2 Forecast", user: "alice", status: "ok" },
            { time: "09:38:55", event: "API key rotated", user: "sysbot", status: "warn" },
            { time: "09:31:22", event: "New user onboarded", user: "hr-bot", status: "ok" },
            { time: "09:14:08", event: "Schema migration completed", user: "devops", status: "ok" },
          ].map(({ time: t, event, user: u, status }, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: "20px",
              padding: "14px 24px",
              borderBottom: i < 4 ? "1px solid #0d1a2d" : "none",
              background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent",
            }}>
              <span style={{ fontSize: "11px", color: "#3d5278", minWidth: "70px" }}>{t}</span>
              <div style={{
                width: "6px", height: "6px", borderRadius: "50%", flexShrink: 0,
                background: status === "ok" ? "#00e5cc" : "#ffb347",
                boxShadow: `0 0 6px ${status === "ok" ? "#00e5cc" : "#ffb347"}`,
              }} />
              <span style={{ fontSize: "12px", color: "#aab8cc", flex: 1 }}>{event}</span>
              <span style={{ fontSize: "11px", color: "#3d5278" }}>by {u}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

// ── Login Form Component ──────────────────────────────────────────────────
const LoginForm = ({ onLogin }) => {
  // useState for controlled components
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({ email: "", password: "", general: "" });
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // ES6 arrow function handler
  const handleChange = (field) => (e) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    setErrors(prev => ({ ...prev, [field]: "", general: "" }));
  };

  // Validation with template literals
  const validate = () => {
    const newErrors = { email: "", password: "", general: "" };
    let valid = true;
    const { email, password } = formData; // ES6 destructuring

    if (!email) {
      newErrors.email = "Email address is required";
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = `"${email}" is not a valid email format`;
      valid = false;
    }

    if (!password) {
      newErrors.password = "Password is required";
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  // onSubmit with e.preventDefault()
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    // Simulate async API call
    await new Promise(r => setTimeout(r, 1400));

    const { email, password } = formData; // ES6 destructuring
    // Arrow function find
    const matchedUser = MOCK_USERS.find(u => u.email === email && u.password === password);

    if (matchedUser) {
      onLogin(matchedUser);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setErrors(prev => ({
        ...prev,
        // Template literal for dynamic error
        general: `Invalid credentials. Attempt ${newAttempts} of 5. ${newAttempts >= 3 ? "Account will lock after 5 failures." : ""}`,
      }));
    }

    setLoading(false);
  };

  const isLocked = attempts >= 5;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#020d1a",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Space Mono', monospace",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Animated background grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `
          linear-gradient(rgba(0,229,204,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,229,204,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        animation: "gridMove 20s linear infinite",
      }} />

      {/* Glow orbs */}
      <div style={{
        position: "absolute", top: "-20%", right: "-10%",
        width: "500px", height: "500px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(0,153,230,0.08) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", bottom: "-20%", left: "-10%",
        width: "400px", height: "400px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(0,229,204,0.06) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* Card */}
      <div style={{
        position: "relative",
        width: "100%", maxWidth: "420px",
        margin: "20px",
        background: "rgba(8,20,40,0.9)",
        border: "1px solid #1e2d4a",
        borderRadius: "12px",
        backdropFilter: "blur(20px)",
        boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,229,204,0.05)",
        overflow: "hidden",
        animation: "slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
      }}>
        {/* Card top accent */}
        <div style={{
          height: "3px",
          background: "linear-gradient(90deg, #00e5cc, #0099e6, transparent)",
        }} />

        <div style={{ padding: "40px" }}>
          {/* Logo / Brand */}
          <div style={{ marginBottom: "36px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
              <div style={{
                width: "36px", height: "36px",
                background: "linear-gradient(135deg, #00e5cc, #0099e6)",
                borderRadius: "8px",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "18px", fontWeight: "900", color: "#020d1a",
              }}>S</div>
              <div>
                <p style={{ margin: 0, fontSize: "14px", letterSpacing: "0.15em", color: "#e8edf5" }}>SKYLINE</p>
                <p style={{ margin: 0, fontSize: "9px", letterSpacing: "0.2em", color: "#3d5278" }}>ANALYTICS PLATFORM</p>
              </div>
            </div>
          </div>

          <h2 style={{
            margin: "0 0 4px",
            fontFamily: "'Bebas Neue', cursive",
            fontSize: "32px", color: "#e8edf5",
            letterSpacing: "0.05em", fontWeight: 400,
          }}>
            Secure Access
          </h2>
          <p style={{ margin: "0 0 32px", fontSize: "11px", color: "#3d5278", lineHeight: 1.6 }}>
            Project Gatekeeper · Authentication Required
          </p>

          {/* Locked state */}
          {isLocked ? (
            <div style={{
              padding: "20px",
              background: "rgba(255,107,107,0.06)",
              border: "1px solid rgba(255,107,107,0.2)",
              borderRadius: "8px",
              textAlign: "center",
            }}>
              <p style={{ margin: "0 0 6px", fontSize: "20px" }}>🔒</p>
              <p style={{ margin: 0, fontSize: "12px", color: "#ff6b6b" }}>
                Account locked. Contact your administrator.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {/* General error */}
              {errors.general && (
                <div style={{
                  padding: "12px 16px",
                  background: "rgba(255,107,107,0.06)",
                  border: "1px solid rgba(255,107,107,0.2)",
                  borderRadius: "6px",
                  marginBottom: "20px",
                  fontSize: "11px",
                  color: "#ff6b6b",
                  lineHeight: 1.6,
                  // Dynamic className simulation via inline style
                  boxShadow: attempts >= 3 ? "0 0 20px rgba(255,107,107,0.1)" : "none",
                }}>
                  {errors.general}
                </div>
              )}

              {/* Controlled input components */}
              <InputField
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={handleChange("email")}
                error={errors.email}
                placeholder="you@skyline.io"
              />
              <InputField
                label="Password"
                type="password"
                value={formData.password}
                onChange={handleChange("password")}
                error={errors.password}
                placeholder="Enter your password"
              />

              {/* Demo hint */}
              <div style={{
                padding: "10px 14px",
                background: "rgba(0,229,204,0.04)",
                border: "1px solid rgba(0,229,204,0.1)",
                borderRadius: "6px",
                marginBottom: "24px",
                fontSize: "10px",
                color: "#3d5278",
                lineHeight: 1.8,
              }}>
                <span style={{ color: "#00e5cc" }}>Demo credentials:</span><br />
                admin@skyline.io / skyline2025<br />
                dev@skyline.io / devpass123
              </div>

              <Button type="submit" loading={loading}>
                Authenticate →
              </Button>
            </form>
          )}

          {/* Footer */}
          <p style={{
            margin: "24px 0 0",
            fontSize: "10px",
            color: "#1e2d4a",
            textAlign: "center",
            lineHeight: 1.6,
          }}>
            Unauthorized access is prohibited.<br />
            All sessions are monitored and recorded.
          </p>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bebas+Neue&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes gridMove {
          from { backgroundPosition: 0 0; }
          to   { backgroundPosition: 40px 40px; }
        }
        input::placeholder { color: #1e2d4a; }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 100px #081428 inset !important;
          -webkit-text-fill-color: #e8edf5 !important;
        }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #020d1a; }
        ::-webkit-scrollbar-thumb { background: #1e2d4a; border-radius: 3px; }
      `}</style>
    </div>
  );
};

// ── Root App — Conditional Rendering ─────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null); // null = not logged in

  // Arrow function handlers
  const handleLogin  = (userData) => setUser(userData);
  const handleLogout = () => setUser(null);

  // isLoggedIn ? <Dashboard /> : <LoginForm />
  return user
    ? <Dashboard user={user} onLogout={handleLogout} />
    : <LoginForm onLogin={handleLogin} />;
}