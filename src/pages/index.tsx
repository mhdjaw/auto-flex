import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { FormEvent } from "react";
import { Annonce } from "@/type/annonce";

export default function Home() {
  const [isLoueur, setIsLoueur] = useState(false);
  const [topAnnonces, setTopAnnonces] = useState<Annonce[]>([]);
  const router = useRouter();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    router.push("/vehicules/vehicules");
  };

  useEffect(() => {
    if (isLoueur) {
      const token = localStorage.getItem("token");
      if (token) {
        router.push("/comptes/compte");
      } else {
        router.push("/auth/login");
      }
    }
  }, [isLoueur, router]);

  // 🔽 Récupère les 6 meilleures annonces
  useEffect(() => {
    const fetchTopAnnonces = async () => {
      try {
        const res = await fetch("/api/annonces/top");
        const data = await res.json();
        setTopAnnonces(data);
      } catch (error) {
        console.error("Erreur lors de la récupération des annonces :", error);
      }
    };

    fetchTopAnnonces();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <header className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Trouvez votre <span className="text-blue-600">voiture idéale</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
            Louez la voiture parfaite en quelques clics, où que vous soyez.
          </p>

          {/* Toggle Loueur/Locataire */}
          <div className="mt-10 flex flex-col items-center">
            <div className="flex items-center gap-4 mb-4">
              <span className={`text-lg font-medium ${!isLoueur ? "text-blue-600" : "text-gray-400"}`}>
                Je cherche une voiture
              </span>
              <label htmlFor="toggleLoueur" className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  id="toggleLoueur"
                  className="sr-only peer"
                  checked={isLoueur}
                  onChange={() => setIsLoueur(!isLoueur)}
                />
                <div className="w-16 h-8 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 transition-colors duration-300"></div>
                <div className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full shadow-md transform peer-checked:translate-x-7 transition-transform duration-300"></div>
              </label>
              <span className={`text-lg font-medium ${isLoueur ? "text-blue-600" : "text-gray-400"}`}>
                Je propose une voiture
              </span>
            </div>
            <p className="text-sm text-gray-500">
              {isLoueur ? "Connectez-vous pour proposer votre véhicule" : "Trouvez le véhicule parfait pour votre voyage"}
            </p>
          </div>
        </header>

        {/* Search Form */}
        <form
          onSubmit={handleSearch}
          className="max-w-3xl mx-auto mb-20 bg-white p-6 sm:p-8 rounded-2xl shadow-xl"
        >
          <div className="flex justify-center">
            <button
              type="submit"
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 transition-all transform hover:scale-105 shadow-lg"
            >
              Commencer ma recherche
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline-block ml-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </form>

        {/* Popular Vehicles Section */}
      <section className="mb-20">
  <div className="text-center mb-12">
    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
      Nos véhicules populaires
    </h2>
    <div className="w-20 h-1 bg-blue-600 mx-auto"></div>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    {topAnnonces.map((annonce) => (
      <div
        key={annonce.id}
        className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-500 transform hover:-translate-y-2 cursor-pointer"
      >
        <div className="relative h-56 overflow-hidden">
          <img
            src={annonce.photos[0]?.url || "/placeholder.jpg"}
            alt={`${annonce.marque} ${annonce.modele}`}
            className="w-full h-full object-cover transition duration-500 hover:scale-110"
          />
          <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold capitalize">
            {annonce.type || "Type inconnu"}
          </div>
        </div>
        <div className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {annonce.marque} {annonce.modele}
              </h3>
              <p className="text-gray-500">{annonce.ville}</p>
            </div>
            <div className="text-right">
              <p className="text-blue-600 font-bold text-xl">
                {annonce.prix}€
                <span className="text-sm font-normal text-gray-500">/jour</span>
              </p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-gray-500 text-sm">
            <div className="flex space-x-2">
              <span>{annonce.places} places</span>
              <span>•</span>
              <span>{annonce.transmission}</span>
            </div>
            <div>
              <span>⭐ {annonce.note}</span>
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
</section>

      </div>
    </div>
  );
}