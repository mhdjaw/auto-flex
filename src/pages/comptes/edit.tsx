import { useState } from "react";
import { FiX, FiUser, FiMail, FiPhone, FiHome, FiCalendar, FiMapPin } from "react-icons/fi";
import countries from "@/data/countries"; // Vous devrez créer ce fichier ou importer une librairie de pays
const sortedCountries = [...countries].sort((a, b) => a.name.localeCompare(b.name));
export default function EditUserModal({ user, onClose, onSave }: { user: any; onClose: () => void; onSave: (updatedData: any) => void }) {
  const [editedUser, setEditedUser] = useState({
    nom: user?.nom || "",
    prenom: user?.prenom || "",
    email: user?.email || "",
    adresse: user?.adresse || "",
    dateNaissance: user?.dateNaissance || "",
    numero_telephone: user?.numero_telephone || "",
    pays: user?.pays || "",
  });

const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, value } = e.target;
  setEditedUser(prev => ({ ...prev, [name]: value }));
};

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(editedUser);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <FiUser className="inline" /> Modifier mon profil
            </h3>
            <button 
              onClick={onClose}
              className="text-white hover:text-blue-100 transition-colors"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-600">Nom</label>
              <div className="relative">
                <input
                  type="text"
                  name="nom"
                  value={editedUser.nom}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                  required
                />
                <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-600">Prénom</label>
              <div className="relative">
                <input
                  type="text"
                  name="prenom"
                  value={editedUser.prenom}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                  required
                />
                <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-600">Email</label>
            <div className="relative">
              <input
                type="email"
                name="email"
                value={editedUser.email}
                onChange={handleInputChange}
                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                required
                disabled
              />
              <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-600">Téléphone</label>
            <div className="relative">
              <input
                type="tel"
                name="numero_telephone"
                value={editedUser.numero_telephone}
                onChange={handleInputChange}
                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                required
              />
              <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-600">Adresse</label>
            <div className="relative">
              <input
                type="text"
                name="adresse"
                value={editedUser.adresse}
                onChange={handleInputChange}
                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                required
              />
              <FiHome className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-600">Date de naissance</label>
              <div className="relative">
                <input
                  type="date"
                  name="dateNaissance"
                  value={editedUser.dateNaissance}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                />
                <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>
               <div className="space-y-1">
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
                      value={editedUser.pays}
                     onChange={handleInputChange}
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

          </div>
          
          {/* Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium hover:shadow-sm"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:shadow-md transition-all text-sm font-medium hover:from-blue-600 hover:to-blue-700"
            >
              Sauvegarder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}