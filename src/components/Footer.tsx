import { motion } from "framer-motion";
import { FiFacebook, FiTwitter, FiInstagram } from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="col-span-1">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-indigo-300"
            >
              AutoFlex
            </motion.div>
            <p className="text-gray-300 text-sm">
              La solution de location de voiture la plus flexible pour vos besoins de mobilité.
            </p>
          </div>

          {/* Liens rapides */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Liens rapides</h4>
            <ul className="space-y-3 text-gray-300">
              <motion.li whileHover={{ x: 5 }}>
                <a href="#" className="hover:text-white transition">Accueil</a>
              </motion.li>
              <motion.li whileHover={{ x: 5 }}>
                <a href="#" className="hover:text-white transition">Véhicules</a>
              </motion.li>
              <motion.li whileHover={{ x: 5 }}>
                <a href="#" className="hover:text-white transition">À propos</a>
              </motion.li>
              <motion.li whileHover={{ x: 5 }}>
                <a href="#" className="hover:text-white transition">Contact</a>
              </motion.li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Contact</h4>
            <ul className="space-y-3 text-gray-300">
              <li>123 Rue AutoFlex</li>
              <li>Paris, France</li>
              <li>contact@autoflex.com</li>
              <li>+33 1 23 45 67 89</li>
            </ul>
          </div>

          {/* Réseaux sociaux */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Réseaux sociaux</h4>
            <div className="flex space-x-4">
              <motion.a 
                whileHover={{ y: -3 }}
                href="#" 
                className="bg-blue-800 p-2 rounded-full hover:bg-blue-700 transition"
              >
                <FiFacebook className="h-5 w-5" />
              </motion.a>
              <motion.a 
                whileHover={{ y: -3 }}
                href="#" 
                className="bg-blue-500 p-2 rounded-full hover:bg-blue-400 transition"
              >
                <FiTwitter className="h-5 w-5" />
              </motion.a>
              <motion.a 
                whileHover={{ y: -3 }}
                href="#" 
                className="bg-pink-600 p-2 rounded-full hover:bg-pink-500 transition"
              >
                <FiInstagram className="h-5 w-5" />
              </motion.a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-10 pt-6 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} AutoFlex. Tous droits réservés.</p>
          <div className="flex justify-center space-x-4 mt-2">
            <a href="#" className="hover:text-white transition">Politique de confidentialité</a>
            <a href="#" className="hover:text-white transition">Conditions d'utilisation</a>
          </div>
        </div>
      </div>
    </footer>
  );
}