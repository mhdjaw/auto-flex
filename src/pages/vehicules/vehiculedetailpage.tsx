import { useRouter } from 'next/router';
import Link from 'next/link';

import { 
  FiMapPin, 
  FiStar, 
  FiPhone, 
  FiMail, 
  FiCheckCircle,
  FiZap, 
  FiInfo, 
  FiDollarSign, 
  FiTrendingUp, 
  FiTruck,
  FiCalendar, 
  FiUsers,
  FiUser,
  FiShield,
  FiDroplet
} from 'react-icons/fi';
import { FiActivity } from 'react-icons/fi';
import { useEffect, useState } from 'react';
import { Annonce } from '@/type/annonce';


export default function VehiculeDetailPage() {
  const router = useRouter();
  const { id } = router.query;
    const { startDate } = router.query;
  const { endDate } = router.query;

const [vehicle, setVehicle] = useState<Annonce | null>(null);
const [mainPhoto, setmainPhoto] = useState<any>(null);

const handleAnnonces = async (annonceId: string | string []) => {
  try {
    const response = await fetch(`/api/annonces/getannonceID?id=${annonceId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) throw new Error('Erreur lors de la récupération');

    const annonceData = await response.json();

   setVehicle(annonceData);

const mainPhotoUrl = annonceData.photos?.find((photo: { isMain: boolean; url: string }) => photo.isMain)?.url || "/default-car.jpg";
setmainPhoto(mainPhotoUrl);

    console.log("DATA REÇUE:", annonceData);  // log la bonne donnée

  } catch (error) {
    console.error("Erreur:", error);
  }
};

 useEffect(() => {
  if (!id) return; // Attendre que l'id soit défini

  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  handleAnnonces(id);  // <-- ici on passe l'id à la fonction
   if (vehicle?.photos?.length) {
    const main = vehicle.photos.find(photo => photo.isMain);
    setmainPhoto(main ? main.url : vehicle.photos[0].url);
  }
}, [id]);  // déclenche quand 'id' change

  
  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 bg-white min-h-screen">
      
      {/* Bouton retour */}
       <Link
  href="/vehicules/vehicules"
  passHref
  legacyBehavior
>
    <a
        className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Retour aux résultats
        </a>
      </Link>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Galerie d'images */}
 <div className="space-y-4">
  <div className="relative rounded-xl overflow-hidden bg-gray-100 aspect-[4/3]">
    <img
      src={mainPhoto}
      alt={`${vehicle?.marque} ${vehicle?.modele}`}
      className="w-full h-full object-cover"
    />
    <div className="absolute bottom-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-md">
      {vehicle?.prix} €/jour
    </div>
  </div>

  {/* Miniatures */}
  <div className="grid grid-cols-4 gap-2">
    {vehicle?.photos && vehicle.photos.length > 0 ? (
      vehicle.photos.map((photo, index) => (
        <div
          key={index}
          className="aspect-square rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition"
          onClick={() => setmainPhoto(photo.url)}  // <-- ici !
        >
          <img
            src={photo.url}
            alt={`Photo ${index + 1}`}
            className="w-full h-full object-cover"
          />
        </div>
      ))
    ) : (
      [1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="aspect-square bg-gray-200 rounded-lg cursor-pointer hover:opacity-80 transition"
        ></div>
      ))
    )}
  </div>
</div>

        {/* Détails du véhicule */}
        <div>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
                {vehicle?.marque} {vehicle?.modele}
              </h1>
              <p className="text-gray-500 mb-3">{vehicle?.annee} • {vehicle?.type}</p>
            </div>
            <div className="flex items-center bg-blue-50 px-2 py-1 rounded-lg">
              <FiStar className="text-yellow-400 fill-current" />
              <span className="ml-1 text-gray-800 font-medium">
                {vehicle?.note} ({vehicle?.nombrelocation})
              </span>
            </div>
          </div>

          <p className="text-gray-700 mb-6">{vehicle?.description}</p>

          {/* Caractéristiques principales */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center text-gray-500 mb-1">
                <FiZap className="mr-2" />
                <span className="text-xs">Carburant</span>
              </div>
              <p className="font-medium">{vehicle?.carburant}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center text-gray-500 mb-1">
            <FiActivity className="mr-2" />              
              <span className="text-xs">Transmission</span>
              </div>
              <p className="font-medium">{vehicle?.transmission}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center text-gray-500 mb-1">
                <FiUsers className="mr-2" />
                <span className="text-xs">Places</span>
              </div>
              <p className="font-medium">{vehicle?.places}</p>
            </div>
          </div>

          <div className="flex gap-4 mb-8">
              {/* <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition">
              <FiPhone /> Contacter
            </button>*/}
              <Link
  href={{pathname:'/vehicules/reservationpage',
     query: { id: vehicle?.id,startDate: startDate,endDate:endDate },
  }}
  passHref
  legacyBehavior
>
  <a className="flex-1 bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition">
    <FiCalendar /> Réserver
  </a>
</Link>
          </div>

          {/* Localisation */}
          <div className="flex items-center text-gray-700 mb-6 p-4 bg-blue-50 rounded-lg">
            <FiMapPin className="text-blue-600 mr-3 flex-shrink-0" />
            <div>
              <p className="font-medium">{vehicle?.adresse}</p>
              <p>{vehicle?.codePostal} {vehicle?.ville}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sections détaillées */}
      <div className="mt-12 grid md:grid-cols-2 gap-8">
        {/* Caractéristiques techniques */}
        <div className="bg-gray-50 p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-4 text-gray-900">Caractéristiques techniques</h2>
          <div className="grid grid-cols-2 gap-4">
            <DetailItem icon={<FiDroplet />} label="Couleur" value={vehicle?.couleur != null ? vehicle.couleur.toString() : "N/A"} />
            <DetailItem icon={<FiTruck />} label="Kilométrage" value={vehicle?.puissance != null ? vehicle.puissance.toString() : "N/A"} />
            <DetailItem icon={<FiActivity  />} label="Consommation" value={vehicle?.consommationMoyenne != null ? vehicle.consommationMoyenne.toString() : "N/A"} />
            <DetailItem icon={<FiTrendingUp />} label="Puissance" value={vehicle?.puissance != null ? vehicle.puissance.toString() : "N/A"} />
            <DetailItem 
              icon={<FiShield />} 
              label="Émission CO₂" 
              value={vehicle?.emissionsCO2 != null ? vehicle.emissionsCO2.toString() : "N/A"} 
            />
          </div>
        </div>

        {/* Conditions de location */}
        <div className="bg-gray-50 p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-4 text-gray-900">Conditions de location</h2>
          <div className="space-y-4">
            <DetailItem icon={<FiInfo />} label="Conditions requises" value={"Permis depuis 3 ans, 25 ans minimum"} />
          </div>
        </div>
      </div>

      {/* Équipements */}
      <div className="mt-8 bg-gray-50 p-6 rounded-xl">
        <h2 className="text-xl font-bold mb-4 text-gray-900">Équipements</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {vehicle?.equipements.map((equipement, index) => (
            <div key={index} className="flex items-center">
              <FiCheckCircle className="text-green-500 mr-2 flex-shrink-0" />
              <span className="text-gray-700">{equipement.nom}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Loueur */}
      <div className="mt-8 bg-blue-50 p-6 rounded-xl">
        <h2 className="text-xl font-bold mb-4 text-gray-900">À propos du loueur</h2>
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <div className="bg-white p-4 rounded-lg shadow-sm w-full sm:w-auto">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-gray-500">
                <FiUser size={20} />
              </div>
              <div>
                <h3 className="font-bold">{`${vehicle?.user.prenom || ""} ${vehicle?.user.nom || "Non renseigné"}`.trim()}</h3>
                <p className="text-gray-600 text-sm">{vehicle?.ville}</p>
              </div>
            </div>
          </div>
          
         {/* <div className="flex-1 space-y-3">
            <div className="flex items-center">
              <FiPhone className="text-gray-500 mr-3 flex-shrink-0" />
              <a href={`tel:${vehicle.owner.phone}`} className="text-blue-600 hover:underline">
                {vehicle.owner.phone}
              </a>
            </div>
            <div className="flex items-center">
              <FiMail className="text-gray-500 mr-3 flex-shrink-0" />
              <a href={`mailto:${vehicle.owner.email}`} className="text-blue-600 hover:underline">
                {vehicle.owner.email}
              </a>
            </div>
          </div>*/}
        </div>
      </div>
    </div>
  );
}

// Composant helper pour les détails
function DetailItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-start">
      <div className="text-gray-500 mr-3 mt-1">{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}