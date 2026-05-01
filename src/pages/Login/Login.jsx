/* src/pages/Login/Login.jsx */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [backgroundIndex, setBackgroundIndex] = useState(0);
  const navigate = useNavigate();

  // Beautiful background images for carousel
  const backgrounds = [
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=800&fit=crop",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=800&fit=crop",
    "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&h=800&fit=crop",
    "https://images.unsplash.com/photo-1555421689-491a97ff2040?w=1200&h=800&fit=crop",
  ];

  // Auto-rotate backgrounds
  useEffect(() => {
    const interval = setInterval(() => {
      setBackgroundIndex((prev) => (prev + 1) % backgrounds.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Load saved credentials
  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberedEmail");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter username and password");
      return;
    }

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      // Demo credentials
      const validUsers = [
        { email: "admin@erp.com", password: "admin123", role: "Admin", name: "Admin User" },
        { email: "admin", password: "1234", role: "Admin", name: "Admin User" },
        { email: "sales@erp.com", password: "sales123", role: "Sales", name: "Sales Manager" },
        { email: "purchase@erp.com", password: "purchase123", role: "Purchase", name: "Purchase Manager" },
        { email: "accounts@erp.com", password: "accounts123", role: "Accountant", name: "Accountant" },
        { email: "inventory@erp.com", password: "inventory123", role: "Inventory", name: "Inventory Manager" },
      ];

      const user = validUsers.find(u => u.email === email && u.password === password);

      if (user) {
        localStorage.setItem("isAuth", "true");
        localStorage.setItem("role", user.role);
        localStorage.setItem("user", JSON.stringify({ name: user.name, email, role: user.role }));
        
        if (rememberMe) {
          localStorage.setItem("rememberedEmail", email);
        } else {
          localStorage.removeItem("rememberedEmail");
        }
        
        navigate("/dashboard");
      } else {
        setError("Invalid username or password");
      }
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Background Carousel */}
      <div className="absolute inset-0 z-0">
        {backgrounds.map((bg, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === backgroundIndex ? "opacity-100" : "opacity-0"
            }`}
            style={{
              backgroundImage: `url(${bg})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute inset-0 bg-black bg-opacity-50"></div>
          </div>
        ))}
      </div>

      {/* Left Side - Brand Section */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 flex-col justify-center items-center text-white p-12">
        <div className="max-w-md text-center animate-fade-in-up">
          <div className="mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xl animate-pulse-slow">
              <span className="text-white font-bold text-3xl">AI</span>
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              AI ERP System
            </h1>
            <p className="text-xl text-gray-200">Enterprise Resource Planning</p>
          </div>
          
          <div className="space-y-4 mt-12">
            <div className="flex items-center gap-3 animate-slide-in-right" style={{ animationDelay: "0.2s" }}>
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <i className="fas fa-chart-line"></i>
              </div>
              <p className="text-left">Real-time Analytics & Insights</p>
            </div>
            <div className="flex items-center gap-3 animate-slide-in-right" style={{ animationDelay: "0.4s" }}>
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                <i className="fas fa-shield-alt"></i>
              </div>
              <p className="text-left">Secure & Reliable Platform</p>
            </div>
            <div className="flex items-center gap-3 animate-slide-in-right" style={{ animationDelay: "0.6s" }}>
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <i className="fas fa-cloud-upload-alt"></i>
              </div>
              <p className="text-left">Cloud-based Accessibility</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 relative z-10 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
          {/* Glassmorphism Card */}
          <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-100">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back</h2>
              <p className="text-gray-500">Sign in to your account to continue</p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 rounded-lg p-4 animate-shake">
                <div className="flex items-center">
                  <i className="fas fa-exclamation-circle text-red-500 mr-3"></i>
                  <span className="text-red-700 text-sm">{error}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              {/* Username Field */}
              <div className="group">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="fas fa-user mr-2 text-blue-500"></i>
                  Username / Email
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter your username"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <i className="fas fa-envelope absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                </div>
              </div>

              {/* Password Field */}
              <div className="group">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="fas fa-lock mr-2 text-blue-500"></i>
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 pl-10 pr-12"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <i className="fas fa-key absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-blue-500 transition-colors"
                  >
                    <i className={`fas ${showPwd ? "fa-eye-slash" : "fa-eye"}`}></i>
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-600">Remember me</span>
                </label>
                <a href="#" className="text-sm text-blue-600 hover:text-blue-700 hover:underline">
                  Forgot Password?
                </a>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Authenticating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-sign-in-alt"></i>
                    Sign In
                  </>
                )}
              </button>

              {/* Demo Credentials */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <p className="text-xs text-center text-gray-500 mb-3">Demo Credentials</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-gray-50 rounded p-2 text-center">
                    <span className="font-semibold">Admin:</span>
                    <div className="text-gray-600">admin@erp.com</div>
                    <div className="text-gray-500 text-xxs">admin123</div>
                  </div>
                  <div className="bg-gray-50 rounded p-2 text-center">
                    <span className="font-semibold">Sales:</span>
                    <div className="text-gray-600">sales@erp.com</div>
                    <div className="text-gray-500 text-xxs">sales123</div>
                  </div>
                  <div className="bg-gray-50 rounded p-2 text-center">
                    <span className="font-semibold">Purchase:</span>
                    <div className="text-gray-600">purchase@erp.com</div>
                    <div className="text-gray-500 text-xxs">purchase123</div>
                  </div>
                  <div className="bg-gray-50 rounded p-2 text-center">
                    <span className="font-semibold">Accounts:</span>
                    <div className="text-gray-600">accounts@erp.com</div>
                    <div className="text-gray-500 text-xxs">accounts123</div>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="text-center mt-6 text-gray-400 text-xs">
            <p>© 2024 AI ERP System. All rights reserved.</p>
          </div>
        </div>
      </div>

      {/* Custom CSS Animations */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
        }

        .animate-slide-in-right {
          animation: slideInRight 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }

        .animate-pulse-slow {
          animation: pulse 3s ease-in-out infinite;
        }

        .text-xxs {
          font-size: 0.65rem;
        }
      `}</style>
    </div>
  );
}