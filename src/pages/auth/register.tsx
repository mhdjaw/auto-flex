import Link from "next/link";
import { motion } from "framer-motion";
import { FiUser, FiMail, FiLock, FiArrowRight, FiPhone, FiCalendar, FiMapPin } from "react-icons/fi";
import toast, { Toaster } from "react-hot-toast";
import { useLoadScript, StandaloneSearchBox } from "@react-google-maps/api";
import { useState, useCallback, useRef, useEffect } from "react";
import countries from "@/data/countries"; // Vous devrez créer ce fichier ou importer une librairie de pays

const libraries: ("places")[] = ["places"];
const sortedCountries = [...countries].sort((a, b) => a.name.localeCompare(b.name));

export default function Register() {
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    confirmPassword: "",
    adresse: "",
    dateNaissance: "",
    numero_telephone: "",
    pays: "",
  });

  const [formValid, setFormValid] = useState(false);
  const [emailValid, setEmailValid] = useState(true);

  useEffect(() => {
    // Validation globale du formulaire
    const isValid = 
      form.nom.length > 0 &&
      form.prenom.length > 0 &&
      form.email.length > 0 && 
      emailValid &&
      form.password.length >= 8 &&
      form.password === form.confirmPassword &&
      form.adresse.length > 0 &&
      form.dateNaissance.length > 0 &&
      form.numero_telephone.length > 0 &&
      form.pays.length > 0;
    
    setFormValid(isValid);
  }, [form, emailValid]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Validation spécifique pour l'email
    if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      setEmailValid(emailRegex.test(value));
    }
    
    setForm({ ...form, [name]: value });
  };

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: libraries,
  });

  const searchBoxRef = useRef<google.maps.places.SearchBox | null>(null);

  const onLoad = useCallback((ref: google.maps.places.SearchBox | null) => {
    searchBoxRef.current = ref;
  }, []);

  const onPlacesChanged = () => {
    const places = searchBoxRef.current?.getPlaces();
    if (places && places.length > 0) {
      const place = places[0];
      setForm((prev) => ({
        ...prev,
        adresse: place.formatted_address || place.name || "",
      }));
    }
  };

  if (!isLoaded) return <div>Chargement...</div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formValid) return;

    if (form.password !== form.confirmPassword) {
      alert("Les mots de passe ne correspondent pas !");
      return;
    }

    try {
      const response = await fetch("/api/users/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nom: form.nom,
          prenom: form.prenom,
          email: form.email,
          password: form.password,
          adresse: form.adresse,
          dateNaissance: form.dateNaissance,
          numero_telephone: form.numero_telephone,
          pays: form.pays,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Une erreur est survenue lors de l'inscription.", {
          style: {
            border: '1px solid #ef4444',
            padding: '16px',
            color: '#ef4444',
            background: '#fef2f2',
          },
          iconTheme: {
            primary: '#ef4444',
            secondary: '#fef2f2',
          },
        });
        return;
      }

      toast.success(
        <div>
          <p className="font-semibold">Inscription réussie ! Bienvenue, {data.prenom}. 🎉</p>
          <p className="text-sm mt-1">Un email de vérification vous a été envoyé.</p>
        </div>, 
        {
          duration: 6000,
          style: {
            border: '1px solid #4ade80',
            padding: '16px',
            color: '#166534',
            background: '#f0fdf4',
          },
          iconTheme: {
            primary: '#4ade80',
            secondary: '#f0fdf4',
          },
        }
      );

    } catch (error) {
      console.error(error);
      toast.error("Erreur serveur, merci de réessayer plus tard.", {
        style: {
          border: '1px solid #ef4444',
          padding: '16px',
          color: '#ef4444',
          background: '#fef2f2',
        },
        iconTheme: {
          primary: '#ef4444',
          secondary: '#fef2f2',
        },
      });
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen flex items-center justify-center px-4 pt-10 pb-10">
      <Toaster 
        position="top-center"
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{}}
        toastOptions={{
          className: '',
          duration: 5000,
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl backdrop-blur-sm border border-white border-opacity-20"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">
              Créer un compte
            </h2>
            <div className="w-16 h-1 bg-gradient-to-r from-blue-400 to-indigo-400 mx-auto rounded-full mb-4"></div>
            <p className="text-gray-500">Rejoignez AutoFlex dès maintenant</p>
          </motion.div>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Nom */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
              Nom
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiUser className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                name="nom"
                required
                value={form.nom}
                onChange={handleChange}
                placeholder="Votre nom"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-gray-700 transition-all duration-200"
              />
            </div>
          </div>

          {/* Prénom */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
              Prénom
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiUser className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                name="prenom"
                required
                value={form.prenom}
                onChange={handleChange}
                placeholder="Votre prénom"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-gray-700 transition-all duration-200"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
              Adresse e-mail
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiMail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="exemple@mail.com"
                className={`w-full pl-10 pr-4 py-3 border ${emailValid ? 'border-gray-200' : 'border-red-500'} rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-gray-700 transition-all duration-200`}
              />
            </div>
            {!emailValid && (
              <p className="mt-1 text-sm text-red-600">Veuillez entrer une adresse email valide</p>
            )}
          </div>

          {/* Date de naissance */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
              Date de naissance
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiCalendar className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="date"
                name="dateNaissance"
                required
                value={form.dateNaissance}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-gray-700 transition-all duration-200"
              />
            </div>
          </div>

          {/* Numéro de téléphone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
              Numéro de téléphone
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiPhone className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="tel"
                name="numero_telephone"
                required
                value={form.numero_telephone}
                onChange={handleChange}
                placeholder="+33 6 12 34 56 78"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-gray-700 transition-all duration-200"
              />
            </div>
          </div>

          {/* Pays */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
              Pays
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiMapPin className="h-5 w-5 text-gray-400" />
              </div>
                        <select
            name="pays"
            required
            value={form.pays}
            onChange={handleChange}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-gray-700 transition-all duration-200 appearance-none bg-white"
          >
            <option value="">Sélectionnez un pays</option>
            {sortedCountries.map((country) => (
              <option key={country.code} value={country.name}>
                {country.name}
              </option>
            ))}
          </select>
            </div>
          </div>

          {/* Mot de passe */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
              Mot de passe (min. 8 caractères)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiLock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="password"
                name="password"
                required
                minLength={8}
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-gray-700 transition-all duration-200"
              />
            </div>
          </div>

          {/* Confirmation mot de passe */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiLock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="password"
                name="confirmPassword"
                required
                minLength={8}
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-10 pr-4 py-3 border ${form.password && form.password !== form.confirmPassword ? 'border-red-500' : 'border-gray-200'} rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-gray-700 transition-all duration-200`}
              />
            </div>
            {form.password && form.password !== form.confirmPassword && (
              <p className="mt-1 text-sm text-red-600">Les mots de passe ne correspondent pas</p>
            )}
          </div>

          {/* Adresse */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
              Adresse
            </label>
            <StandaloneSearchBox
              onLoad={onLoad}
              onPlacesChanged={onPlacesChanged}
            >
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiMapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="adresse"
                  placeholder="Entrez votre adresse"
                  value={form.adresse}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-gray-700 transition-all duration-200"
                  required
                />
              </div>
            </StandaloneSearchBox>
          </div>

          {/* Bouton */}
          <motion.button
            whileHover={formValid ? { scale: 1.02 } : {}}
            whileTap={formValid ? { scale: 0.98 } : {}}
            type="submit"
            disabled={!formValid}
            className={`w-full py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 flex items-center justify-center ${
              formValid 
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-blue-200'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            S'inscrire
            <FiArrowRight className="ml-2" />
          </motion.button>
        </form>

        {/* Lien de connexion */}
        <motion.p
          initial={{ opacity: 0.8 }}
          whileHover={{ opacity: 1 }}
          className="text-center text-sm text-gray-600 mt-8"
        >
          Déjà un compte ?{" "}
          <Link
            href="/auth/login"
            className="text-blue-600 hover:text-indigo-600 font-medium transition-colors duration-200"
          >
            Connectez-vous ici
          </Link>
        </motion.p>
      </motion.div>
    </div>
  );
}