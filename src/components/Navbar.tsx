import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiUser, FiMenu, FiX, FiLogOut, FiChevronDown, FiSettings, FiHeart } from "react-icons/fi";
import { useState, useEffect } from "react";
import { User } from "@/type/annonce";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  // Effet de scintillement pour le logo
  const [glow, setGlow] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchUserData();
      setIsLoggedIn(true);
    }

    const interval = setInterval(() => {
      setGlow(Math.random() * 0.5);
    }, 3000);

    const handleAuthChange = (e: CustomEvent) => {
      setIsLoggedIn(e.detail.isLoggedIn);
      setUser(e.detail.user || null);
    };

    window.addEventListener("authChange", handleAuthChange as EventListener);
    
    return () => {
      window.removeEventListener("authChange", handleAuthChange as EventListener);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setUser(null);
    setProfileMenuOpen(false);
    
    window.dispatchEvent(new CustomEvent("authChange", {
      detail: { isLoggedIn: false, user: null }
    }));
    
    if (typeof window !== "undefined") {
      window.location.href = "/auth/login";
    }
  };

  async function fetchUserData() {
  try {
    const response = await fetch("/api/users/getUser", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erreur ${response.status}: ${errorText}`);
    }

    const userData = await response.json();
    setUser(userData);
    return userData;
  } catch (error) {
    console.error("fetchUserData error:", error);
    return null;
  }
}


  const navItems = [
    { href: "/", label: "Accueil", icon: null },
    { href: "/vehicules/vehicules", label: "Véhicules", icon: null },
    { href: "/about", label: "À propos", icon: null },
    { href: "/contact", label: "Contact", icon: null },
  ];

  return (
    <header className="bg-white/95 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-gray-100/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
        {/* Logo animé avec effet de lumière */}
        <Link href="/" passHref>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center cursor-pointer relative"
          >
            <motion.div
              animate={{ 
                rotate: [0, 5, -5, 0],
                opacity: [1, 0.8, 1]
              }}
              transition={{ 
                duration: 8,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut"
              }}
              className="relative"
            >
              <motion.div
                animate={{ opacity: glow }}
                className="absolute inset-0 bg-indigo-400/20 blur-md rounded-full"
              />
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-sm">AF</span>
              </div>
            </motion.div>
            <motion.h1 
              className="ml-3 text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600"
              
            >
              Auto<span className="font-extrabold">Flex</span>
            </motion.h1>
          </motion.div>
        </Link>

        {/* Navigation desktop */}
        <nav className="hidden md:flex items-center space-x-1">
          {navItems.map(({ href, label }) => (
            <Link key={href} href={href}>
              <motion.div
                className="relative px-4 py-2"
                onHoverStart={() => setHoveredItem(href)}
                onHoverEnd={() => setHoveredItem(null)}
              >
                <motion.span
                  className={`block relative z-10 transition-colors duration-300 ${
                    hoveredItem === href ? "text-indigo-600 font-medium" : "text-gray-700 hover:text-gray-900"
                  }`}
                >
                  {label}
                </motion.span>
                {hoveredItem === href && (
                  <motion.div
                    layoutId="navHover"
                    className="absolute inset-0 bg-gradient-to-r from-indigo-50/70 to-blue-50/70 rounded-lg backdrop-blur-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.div>
            </Link>
          ))}

          <div className="flex space-x-2 ml-6 pl-6 border-l border-gray-200/50">
            {isLoggedIn ? (
              <div className="relative">
                <motion.button 
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl transition-all duration-300 hover:bg-gray-50/50 group relative overflow-hidden"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                >
                  <motion.div
                    initial={false}
                    animate={{ 
                      scale: profileMenuOpen ? 1.1 : 1,
                      rotate: profileMenuOpen ? 5 : 0
                    }}
                    className="relative"
                  >
                    <img 
                      src={user?.photoProfil || "/pp.jpg"} 
                      alt="Photo de profil" 
                      className="w-9 h-9 rounded-full object-cover border-2 border-white group-hover:border-indigo-100 transition-all duration-300 shadow-sm"
                    />
                    <div className="absolute inset-0 rounded-full border border-gray-200/50 pointer-events-none" />
                  </motion.div>
                  <span className="text-gray-700 group-hover:text-indigo-600 font-medium">
                    {user?.prenom || "Mon compte"}
                  </span>
                  <motion.div
                    animate={{ rotate: profileMenuOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <FiChevronDown className="w-4 h-4 text-gray-500 transition-all duration-300 group-hover:text-indigo-500" />
                  </motion.div>
                  
                  {/* Effet de fond animé */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-r from-indigo-50/0 to-blue-50/0 -z-10"
                    animate={{
                      background: [
                        "linear-gradient(to right, rgba(224, 231, 255, 0), rgba(219, 234, 254, 0))",
                        "linear-gradient(to right, rgba(224, 231, 255, 0.3), rgba(219, 234, 254, 0.3))",
                        "linear-gradient(to right, rgba(224, 231, 255, 0), rgba(219, 234, 254, 0))"
                      ]
                    }}
                    transition={{ duration: 4, repeat: Infinity }}
                  />
                </motion.button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-lg rounded-xl shadow-xl border border-gray-200/30 z-50 overflow-hidden"
                    >
                      <div className="bg-gradient-to-r from-indigo-50/30 to-blue-50/30 p-4 border-b border-gray-200/30">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={user?.photoProfil || "/pp.jpg"} 
                            alt="Photo de profil" 
                            className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                          />
                          <div>
                            <p className="font-medium text-gray-800">{user?.prenom || "Utilisateur"}</p>
                            <p className="text-xs text-gray-500">Compte Premium</p>
                          </div>
                        </div>
                      </div>
                      
                      <Link href="/comptes/compte">
                        <motion.div
                          className="px-4 py-3 hover:bg-gray-50/50 cursor-pointer flex items-center space-x-3 border-b border-gray-200/30"
                          whileHover={{ x: 5 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setProfileMenuOpen(false)}
                        >
                          <div className="p-1.5 bg-blue-100/50 rounded-lg">
                            <FiUser className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="text-gray-700">Mon profil</span>
                        </motion.div>
                      </Link>
                      
                      <Link href="/comptes/favoris">
                        <motion.div
                          className="px-4 py-3 hover:bg-gray-50/50 cursor-pointer flex items-center space-x-3 border-b border-gray-200/30"
                          whileHover={{ x: 5 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setProfileMenuOpen(false)}
                        >
                          <div className="p-1.5 bg-pink-100/50 rounded-lg">
                            <FiHeart className="w-4 h-4 text-pink-600" />
                          </div>
                          <span className="text-gray-700">Favoris</span>
                        </motion.div>
                      </Link>
                      
                  {/*   <Link href="/comptes/parametres">
                        <motion.div
                          className="px-4 py-3 hover:bg-gray-50/50 cursor-pointer flex items-center space-x-3"
                          whileHover={{ x: 5 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setProfileMenuOpen(false)}
                        >
                          <div className="p-1.5 bg-gray-100/50 rounded-lg">
                            <FiSettings className="w-4 h-4 text-gray-600" />
                          </div>
                          <span className="text-gray-700">Paramètres</span>
                        </motion.div>
                      </Link>*/} 
                      
                      <div className="border-t border-gray-200/30"></div>
                      
                      <motion.button
                        className="w-full px-4 py-3 text-left hover:bg-gray-50/50 flex items-center space-x-3 text-red-500 group"
                        whileHover={{ x: 5 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleLogout}
                      >
                        <div className="p-1.5 bg-red-100/50 rounded-lg group-hover:bg-red-100/70">
                          <FiLogOut className="w-4 h-4" />
                        </div>
                        <span>Déconnexion</span>
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1, type: "spring" }}
                >
                  <Link href="/auth/login">
                    <motion.button
                      whileHover={{ 
                        scale: 1.03,
                        background: "linear-gradient(to right, #f3f4f6, #f9fafb)"
                      }}
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 border border-gray-200/70 hover:border-gray-300 bg-white/80 backdrop-blur-sm"
                    >
                      <FiUser className="w-5 h-5 text-gray-600" />
                      <span className="text-gray-700">Connexion</span>
                    </motion.button>
                  </Link>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, type: "spring" }}
                >
                  <Link href="/auth/register">
                    <motion.button
                      whileHover={{ 
                        scale: 1.03,
                        boxShadow: "0 4px 14px -2px rgba(79, 70, 229, 0.3)"
                      }}
                      whileTap={{ scale: 0.97 }}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 shadow-md shadow-blue-500/20 hover:from-blue-600 hover:to-indigo-600 relative overflow-hidden"
                    >
                      <motion.span 
                        className="relative z-10"
                        animate={{ 
                          textShadow: [
                            "0 0 0px rgba(255,255,255,0)",
                            "0 0 5px rgba(255,255,255,0.3)",
                            "0 0 0px rgba(255,255,255,0)"
                          ]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                      >
                        S'inscrire
                      </motion.span>
                      <motion.div 
                        className="absolute inset-0 bg-gradient-to-r from-blue-400/30 to-indigo-400/30 -z-10"
                        animate={{
                          backgroundPosition: ["0% 0%", "100% 100%"]
                        }}
                        transition={{ duration: 4, repeat: Infinity, repeatType: "reverse" }}
                      />
                    </motion.button>
                  </Link>
                </motion.div>
              </>
            )}
          </div>
        </nav>

        {/* Bouton menu mobile */}
        <motion.button
          className="md:hidden p-2 rounded-xl hover:bg-gray-100/50 transition-colors relative"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Menu mobile"
        >
          {mobileMenuOpen ? (
            <motion.div
              animate={{ rotate: 180 }}
              transition={{ type: "spring" }}
            >
              <FiX className="w-6 h-6 text-gray-700" />
            </motion.div>
          ) : (
            <motion.div
              animate={{ rotate: 0 }}
              transition={{ type: "spring" }}
            >
              <FiMenu className="w-6 h-6 text-gray-700" />
            </motion.div>
          )}
          <motion.div 
            className="absolute inset-0 rounded-xl border border-gray-200/50 pointer-events-none"
            animate={{
              borderColor: mobileMenuOpen ? "rgba(79, 70, 229, 0.3)" : "rgba(229, 231, 235, 0.5)"
            }}
          />
        </motion.button>
      </div>

      {/* Menu mobile */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden bg-white/95 backdrop-blur-lg"
          >
            <div className="px-6 py-4 space-y-1 border-t border-gray-200/50">
              {navItems.map(({ href, label }, index) => (
                <Link key={href} href={href}>
                  <motion.div
                    className="py-3 px-4 rounded-lg hover:bg-gray-50/50 transition-colors"
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ 
                      delay: index * 0.05 + 0.1,
                      type: "spring",
                      stiffness: 300
                    }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className="text-gray-700 font-medium">{label}</span>
                  </motion.div>
                </Link>
              ))}
              
              <div className="pt-2 space-y-2">
                {isLoggedIn ? (
                  <>
                    <motion.div
                      initial={{ x: -30, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ 
                        delay: navItems.length * 0.05 + 0.1,
                        type: "spring",
                        stiffness: 300
                      }}
                    >
                      <Link href="/comptes/compte">
                        <button
                          className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-gray-50/50 border border-gray-200/50"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <div className="relative">
                            <img 
                              src={user?.photoProfil || "/pp.jpg"} 
                              alt="Photo de profil" 
                              className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                            />
                            <div className="absolute inset-0 rounded-full border border-gray-200/50 pointer-events-none" />
                          </div>
                          <div className="text-left">
                            <p className="text-gray-700 font-medium">{user?.prenom || "Mon compte"}</p>
                            <p className="text-xs text-gray-500">Voir le profil</p>
                          </div>
                        </button>
                      </Link>
                    </motion.div>
                    
                    <motion.div
                      initial={{ x: -30, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ 
                        delay: (navItems.length * 0.05 + 0.15),
                        type: "spring",
                        stiffness: 300
                      }}
                    >
                      <button
                        className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl hover:shadow-lg shadow-md shadow-red-500/20"
                        onClick={() => {
                          handleLogout();
                          setMobileMenuOpen(false);
                        }}
                      >
                        <FiLogOut className="w-5 h-5" />
                        <span>Déconnexion</span>
                      </button>
                    </motion.div>
                  </>
                ) : (
                  <>
                    <motion.div
                      initial={{ x: -30, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ 
                        delay: navItems.length * 0.05 + 0.1,
                        type: "spring",
                        stiffness: 300
                      }}
                    >
                      <Link href="/auth/login">
                        <button
                          className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-gray-50/50 border border-gray-200/50"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <FiUser className="w-5 h-5 text-gray-600" />
                          <span className="text-gray-700 font-medium">Connexion</span>
                        </button>
                      </Link>
                    </motion.div>
                    
                    <motion.div
                      initial={{ x: -30, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ 
                        delay: (navItems.length * 0.05 + 0.15),
                        type: "spring",
                        stiffness: 300
                      }}
                    >
                      <Link href="/auth/register">
                        <button
                          className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl hover:shadow-lg text-center font-medium shadow-md shadow-blue-500/20"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          S'inscrire
                        </button>
                      </Link>
                    </motion.div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;