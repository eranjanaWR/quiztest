import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUser, FiLock, FiLogIn, FiShield, FiZap } from "react-icons/fi";
import "./Login.css";

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const defaultUsers = [
    { username: "admin", password: "admin", role: "admin", display: "Admin" },
    { username: "user", password: "user", role: "user", display: "User" },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    setTimeout(() => {
      const found = defaultUsers.find(
        (u) => u.username === username.toLowerCase() && u.password === password
      );

      if (found) {
        localStorage.setItem("quizUser", JSON.stringify({ username: found.username, role: found.role, display: found.display }));
        onLogin(found);
      } else {
        setError("Invalid username or password");
      }
      setIsLoading(false);
    }, 800);
  };

  const quickLogin = (user) => {
    setUsername(user.username);
    setPassword(user.password);
    setIsLoading(true);
    setTimeout(() => {
      localStorage.setItem("quizUser", JSON.stringify({ username: user.username, role: user.role, display: user.display }));
      onLogin(user);
      setIsLoading(false);
    }, 600);
  };

  return (
    <div className="login-page">
      {/* Animated Background Particles */}
      <div className="particles">
        {Array.from({ length: 30 }).map((_, i) => (
          <span key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${i * 0.3}s`,
            animationDuration: `${4 + Math.random() * 6}s`,
            width: `${2 + Math.random() * 4}px`,
            height: `${2 + Math.random() * 4}px`,
          }} />
        ))}
      </div>

      {/* Floating Math Symbols */}
      <div className="login-math-bg">
        {["∑", "π", "∫", "√", "∞", "Δ", "θ", "λ", "÷", "×"].map((s, i) => (
          <span key={i} className="login-math-symbol" style={{
            left: `${5 + (i * 10) % 90}%`,
            top: `${10 + (i * 13) % 80}%`,
            animationDelay: `${i * 0.8}s`,
            animationDuration: `${6 + i * 1.5}s`,
          }}>{s}</span>
        ))}
      </div>

      <motion.div className="login-container"
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}>

        {/* Logo */}
        <div className="login-logo">
          <div className="logo-icon">
            <FiZap />
          </div>
          <h1 className="login-brand">MathQuiz</h1>
          <p className="login-tagline">Challenge Your Mathematical Mind</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <FiUser className="input-icon" />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="login-input"
              required
            />
            <div className="input-glow" />
          </div>

          <div className="input-group">
            <FiLock className="input-icon" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
              required
            />
            <div className="input-glow" />
          </div>

          <AnimatePresence>
            {error && (
              <motion.p className="login-error"
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}>
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button type="submit" className="login-btn"
            disabled={isLoading}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            {isLoading ? (
              <div className="login-spinner" />
            ) : (
              <><FiLogIn /> Sign In</>
            )}
          </motion.button>
        </form>

        {/* Divider */}
        <div className="login-divider">
          <span>Quick Login</span>
        </div>

        {/* Quick Login Buttons */}
        <div className="quick-login-row">
          <motion.button className="quick-btn admin"
            onClick={() => quickLogin(defaultUsers[0])}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <FiShield /> Admin
          </motion.button>
          <motion.button className="quick-btn user-btn"
            onClick={() => quickLogin(defaultUsers[1])}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <FiUser /> User
          </motion.button>
        </div>

        <p className="login-hint">
          Default credentials: <strong>admin/admin</strong> or <strong>user/user</strong>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
