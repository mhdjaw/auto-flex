import Link from 'next/link';
import { useState, useMemo,useEffect } from "react";
import { FiSearch, FiFilter, FiStar, FiMapPin, FiPhone, FiCalendar } from "react-icons/fi";
import { Annonce } from '@/type/annonce';
import toast, { Toaster } from "react-hot-toast";

export default function Vehicles() {
  const [search, setSearch] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const [annonces, setAnnonces] = useState<Annonce[]>([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
    marque: "",
    modele: "",
    type: "",
    carburant: "",
    transmission: "",
    ville: "",
    prixMin: "",
    prixMax: "",
    startDate: "",
    endDate: ""
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [vehiclesPerPage] = useState(15);
const [totalCount, setTotalCount] = useState(0);

const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, value } = e.target;

  if ((name === "prixMin" || name === "prixMax") && value !== "") {
    const valNum = Number(value);
    if (valNum < 0) return; // empêche valeurs négatives

    if (name === "prixMin" && filters.prixMax !== "" && valNum > Number(filters.prixMax)) {
      toast.error("Le prix minimum ne peut pas être supérieur au prix maximum");
      return;
    }
    if (name === "prixMax" && filters.prixMin !== "" && valNum < Number(filters.prixMin)) {
      toast.error("Le prix maximum ne peut pas être inférieur au prix minimum");
      return;
    }
  }

  setFilters({ ...filters, [name]: value });
  setCurrentPage(1); // Reset à la première page quand les filtres changent
};

const marques = useMemo(() => {
  const marquesUniques = Array.from(new Set(annonces.map((a) => a.marque)));
  return marquesUniques.sort();
}, [annonces]);

const modeles = useMemo(() => {
  const modelesUniques = Array.from(new Set(annonces.map((a) => a.modele)));
  return modelesUniques.sort();
}, [annonces]);

const types = useMemo(() => {
  const typesUniques = Array.from(new Set(annonces.map((a) => a.type)));
  return typesUniques.sort();
}, [annonces]);

const carburants = useMemo(() => {
  const carburantsUniques = Array.from(new Set(annonces.map((a) => a.carburant)));
  return carburantsUniques.sort();
}, [annonces]);

const transmissions = useMemo(() => {
  const transmissionsUniques = Array.from(new Set(annonces.map((a) => a.transmission)));
  return transmissionsUniques.sort();
}, [annonces]);

const villes = useMemo(() => {
  const villesUniques = Array.from(new Set(annonces.map((a) => a.ville)));
  return villesUniques.sort();
}, [annonces]);

const prix = useMemo(() => {
  const prixUniques = Array.from(new Set(annonces.map((a) => a.prix)));
  return prixUniques.sort((a, b) => a - b);
}, [annonces]);

  const resetFilters = () => {
    setFilters({
    marque: "",
    modele: "",
    type: "",
    carburant: "",
    transmission: "",
    ville: "",
    prixMin: "",
    prixMax: "",
    startDate: "",
    endDate: ""
    });
    setSearch("");
    setCurrentPage(1);
  };
const fetchAnnonces = async () => {
    try {
          setLoading(true);
      const query = new URLSearchParams(
  Object.entries({ ...filters, search }).filter(([_, v]) => v !== "")
).toString();


      const res = await fetch(`/api/annonces/getAllannonces?${query}&page=${currentPage}&limit=${vehiclesPerPage}`);
      const data = await res.json();
      setAnnonces(data.annonces);
      setTotalCount(data.pagination.totalPages); // 👈 ajoute cette ligne
      
    } catch (error) {
      toast.error("Erreur lors du chargement des véhicules");
    }
    finally {
    setLoading(false);
  }
  };

useEffect(() => {
  fetchAnnonces();
}, [filters, currentPage,search]);




  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
          fetchAnnonces()
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalCount) {
      setCurrentPage(currentPage + 1);
      fetchAnnonces()
    }
  };
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header avec titre et bouton filtre mobile */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Nos véhicules disponibles</h1>
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="md:hidden flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            <FiFilter /> Filtres
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filtres - Sidebar (mobile et desktop) */}
          <aside className={`${mobileFiltersOpen ? 'block' : 'hidden'} md:block w-full md:w-72 bg-white p-6 rounded-xl shadow-md`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Filtrer les résultats</h2>
              {mobileFiltersOpen && (
                <button 
                  onClick={() => setMobileFiltersOpen(false)}
                  className="md:hidden text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Barre de recherche */}
            <div className="relative mb-6">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Filtres */}
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
                <input
                  type="date"
                  name="startDate"
                  value={filters.startDate}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
                <input
                  type="date"
                  name="endDate"
                  value={filters.endDate}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marque</label>
                <select
                  name="marque"
                  value={filters.marque}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Toutes les marques</option>
                  {marques.map((marque) => (
                    <option key={marque} value={marque}>
                      {marque}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type de véhicule</label>
                <select
                  name="type"
                  value={filters.type}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Tous les types</option>
                  {types.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Carburant</label>
                <select
                  name="carburant"
                  value={filters.carburant}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Tous</option>
                  {carburants.map((carburant) => (
                    <option key={carburant} value={carburant}>
                      {carburant}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Transmission</label>
                <select
                  name="transmission"
                  value={filters.transmission}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Toutes</option>
                  {transmissions.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Localisation</label>
                <select
                  name="ville"
                  value={filters.ville}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Toutes</option>
                  {villes.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix min (€)</label>
                  <input
                    type="number"
                    name="prixMin"
                    min="0"
                    value={filters.prixMin}
                    onChange={handleFilterChange}
                    placeholder="0"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix max (€)</label>
                  <input
                    type="number"
                    name="prixMax"
                    min="0"
                    value={filters.prixMax}
                    onChange={handleFilterChange}
                    placeholder="100+"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={resetFilters}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Réinitialiser
                </button>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="md:hidden flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  Appliquer
                </button>
              </div>
            </div>
          </aside>

          {/* Contenu principal */}
          <main className="flex-1">
            {/* Résumé des filtres */}
            <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-wrap gap-2">
              {(filters.marque || filters.type || filters.carburant || filters.transmission || filters.ville || filters.prixMin || filters.prixMax) && (
                <span className="text-sm text-gray-600">Filtres appliqués :</span>
              )}
              {filters.marque && (
                <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
                  Marque: {filters.marque}
                </span>
              )}
              {filters.type && (
                <span className="bg-purple-100 text-purple-800 text-xs px-3 py-1 rounded-full">
                  Type: {filters.type}
                </span>
              )}
              {filters.carburant && (
                <span className="bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full">
                  Carburant: {filters.carburant}
                </span>
              )}
              {filters.transmission && (
                <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full">
                  Transmission: {filters.transmission}
                </span>
              )}
              {filters.ville && (
                <span className="bg-pink-100 text-pink-800 text-xs px-3 py-1 rounded-full">
                  Localisation: {filters.ville}
                </span>
              )}
              {filters.prixMin && (
                <span className="bg-indigo-100 text-indigo-800 text-xs px-3 py-1 rounded-full">
                  Prix min: {filters.prixMin}€
                </span>
              )}
              {filters.prixMax && (
                <span className="bg-indigo-100 text-indigo-800 text-xs px-3 py-1 rounded-full">
                  Prix max: {filters.prixMax}€
                </span>
              )}
              {(filters.marque || filters.type || filters.carburant || filters.transmission || filters.ville || filters.prixMin || filters.prixMax) && (
                <button
                  onClick={resetFilters}
                  className="text-xs text-blue-600 hover:text-blue-800 ml-2"
                >
                  Tout effacer
                </button>
              )}
            </div>

            {/* Nombre de résultats */}
            <p className="text-gray-600 mb-6">
              {annonces.length} {annonces.length > 1 ? "véhicules trouvés" : "véhicule trouvé"}
            </p>

            {/* Liste des véhicules */}
           {annonces.length > 0 ? (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {annonces.map((vehicle) => {
      const mainPhoto = vehicle.photos?.find(photo => photo.isMain)?.url || "/default-car.jpg";

      return (
        <div
          key={vehicle.id}
          className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border border-gray-100"
        >
          {/* Image avec badge de prix */}
          <div className="relative">
            <img
              src={mainPhoto}
              alt={vehicle.marque}
              className="w-full h-48 object-cover"
            />
            <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-md">
              {vehicle.prix}€/jour
            </div>
          </div>

          {/* Contenu de la carte */}
          <div className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="font-bold text-xl text-gray-900 mb-1">
                  {vehicle.marque}
                </h2>
                <p className="text-gray-500 text-sm">{vehicle.modele}</p>
              </div>
              <div className="flex items-center text-yellow-500">
                <FiStar className="fill-current" />
                <span className="ml-1 text-gray-700 font-medium">
                  {vehicle.nombrelocation || 0} ({vehicle.note || 0})
                </span>
              </div>
            </div>

            {/* Localisation */}
            <div className="flex items-center text-gray-500 mt-2 mb-3">
              <FiMapPin className="mr-1" size={14} />
              <span className="text-sm">{vehicle.ville}</span>
            </div>

            {/* Description */}
            <p className="text-gray-600 text-sm mb-4 line-clamp-2 h-10">
              {vehicle.description}
            </p>

            {/* Caractéristiques */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="flex items-center text-gray-600 text-sm">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                {vehicle.places} places
              </div>
              <div className="flex items-center text-gray-600 text-sm">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                {vehicle.transmission}
              </div>
              <div className="flex items-center text-gray-600 text-sm">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                {vehicle.type}
              </div>
              <div className="flex items-center text-gray-600 text-sm">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
                {vehicle.carburant}
              </div>
            </div>

            {/* Boutons d'action */}
          <div className="flex justify-center gap-3">
  <Link
    href={{
      pathname: '/vehicules/vehiculedetailpage',
      query: { id: vehicle.id,startDate: filters.startDate,endDate:filters.endDate },
    }}
    passHref
    legacyBehavior
  >
    <a className="w-48 bg-white border border-blue-600 text-blue-600 py-2 rounded-lg hover:bg-blue-50 transition flex items-center justify-center gap-2">
      <FiCalendar size={16} /> Réserver
    </a>
  </Link>
</div>


          </div>
        </div>
      );
    })}
  </div>
) : (
              <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-900">Aucun véhicule trouvé</h3>
                <p className="mt-1 text-gray-500">
                  Essayez d'ajuster vos filtres de recherche pour voir plus de résultats.
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            )}
            {loading ? (
  <p className="text-center text-gray-500">Chargement...</p>
) : annonces.length > 0 ? (
  <div className="grid ...">  </div>
) : (
  <p className="text-center text-gray-500">Aucun véhicule trouvé.</p>
)}

             {/* Pagination */}
              <div className="mt-8 flex justify-center">
                <nav className="inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                  <button
                    onClick={goToPrevPage}
                    disabled={currentPage === 1}
                    className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                    <span className="sr-only">Précédent</span>
                    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>

                  {Array.from({ length: totalCount }, (_, i) => i + 1).map((number) => (
                    <button
                      key={number}
                      onClick={() => paginate(number)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === number 
                        ? 'bg-blue-600 border-blue-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}`}
                    >
                      {number}
                    </button>
                  ))}

                  <button
                    onClick={goToNextPage}
                    disabled={currentPage === totalCount}
                    className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${currentPage === totalCount ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                    <span className="sr-only">Suivant</span>
                    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                </nav>
              </div>
            
          </main>
        </div>
      </div>
    </div>
  );
}