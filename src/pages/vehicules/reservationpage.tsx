import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { FiCalendar, FiClock, FiMapPin, FiPhone, FiUser, FiCreditCard, FiArrowLeft } from "react-icons/fi";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { addDays, differenceInDays, format } from "date-fns";
import Link from 'next/link';
import { useRouter } from "next/router";
import { Annonce } from "@/type/annonce";
import { fr } from "date-fns/locale";
import toast, { Toaster } from "react-hot-toast";

// Objet véhicule par défaut
const defaultVehicle = {
  id: 0,
  name: "Tesla Model 3",
  brand: "Tesla",
  pricePerDay: 45,
  image: "/tesla.jpeg",
  description: "Électrique, autonome et confortable avec une autonomie de 500km. Parfait pour les longs trajets.",
  seats: 5,
  fuel: "Électrique",
  type: "Berline",
  transmission: "Automatique",
  location: "Paris",
  rating: 4.8,
  reviews: 124,
};

const ReservationPage = () => {
    const router = useRouter();
  const { id } = router.query;
    const { startDate } = router.query;
  const { endDate } = router.query;
    const [vehicle, setVehicle] = useState<Annonce | null>(null);
    const [mainPhoto, setmainPhoto] = useState<any>(null);
//  const navigate = useNavigate();
  
  // Utilisation du véhicule par défaut si aucun ID ou véhicule n'est trouvé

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
 if (startDate && endDate) {
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        setDateRange([
          {
            startDate: start,
            endDate: end,
            key: "selection",
          },
        ]);
      }
    }
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  handleAnnonces(id);  // <-- ici on passe l'id à la fonction
   if (vehicle?.photos?.length) {
    const main = vehicle.photos.find(photo => photo.isMain);
    setmainPhoto(main ? main.url : vehicle.photos[0].url);
  }
}, [id,startDate, endDate]);  // déclenche quand 'id' change

  

  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(),
      endDate: addDays(new Date(), 3),
      key: "selection",
    },
  ]);

  const [userInfo, setUserInfo] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    licenseNumber: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("credit");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);


  const handleDateChange = (ranges: any) => {
    setDateRange([ranges.selection]);
  };

  const handleUserInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserInfo(prev => ({ ...prev, [name]: value }));
  };

  const calculateTotal = () => {
    const days = differenceInDays(dateRange[0].endDate, dateRange[0].startDate) + 1;
      if (!vehicle?.prix) return null; // ou throw new Error("Prix manquant");
      return days * vehicle.prix;
  };
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);

  const totalDays = differenceInDays(dateRange[0].endDate, dateRange[0].startDate) + 1;
  const totalPrice = vehicle?.prix ? vehicle.prix * totalDays : 0;

  try {
  const res = await fetch("/api/reservations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({
      annonceId: vehicle?.id,
      startDate: dateRange[0].startDate,
      endDate: dateRange[0].endDate,
      totalPrice,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    // Ne pas remonter l'erreur vers React, juste l'afficher
    toast.error(data.message || "Échec de la réservation.");
    return; // ⛔ Arrêter ici pour éviter toast.success
  }

  toast.success("Réservation effectuée avec succès !");
} catch (error: any) {
  console.error("Erreur lors de la réservation", error);
  toast.error(error.message || "Erreur lors de la réservation. Veuillez réessayer.");
} finally {
  setIsLoading(false);
}
};
 return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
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
      <div className="max-w-4xl mx-auto">
        <Link
  href={{
    pathname: '/vehicules/vehiculedetailpage',
    query: { id: vehicle?.id },  // <-- ici tu passes l'id
  }}
  passHref
  legacyBehavior
>
    <a
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6">
          <FiArrowLeft className="mr-2" />
          Retour aux véhicules
          </a>
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Réserver {vehicle?.marque}</h1>


        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Détails du véhicule */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold mb-4">{vehicle?.marque}</h2>
            
            <div className="mb-6">
              <img
                src={mainPhoto}
                alt={vehicle?.marque}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
              <h3 className="font-bold text-lg">{vehicle?.modele}</h3>
              <div className="flex items-center text-gray-600 mt-1">
                <FiMapPin className="mr-1" size={14} />
                <span className="text-sm">{vehicle?.ville}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Prix par jour</span>
                <span className="font-medium">{vehicle?.prix} €</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Type</span>
                <span className="font-medium">{vehicle?.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Carburant</span>
                <span className="font-medium">{vehicle?.carburant}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Transmission</span>
                <span className="font-medium">{vehicle?.transmission}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Places</span>
                <span className="font-medium">{vehicle?.places}</span>
              </div>
            </div>
          </div>

          {/* Formulaire de réservation */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit}>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                <h2 className="text-xl font-semibold mb-4">Dates de location</h2>
                
                <div className="mb-6">
                  <DateRange
                    editableDateInputs={true}
                    onChange={handleDateChange}
                    moveRangeOnFirstSelection={false}
                    ranges={dateRange}
                    minDate={new Date()}
                    rangeColors={["#3b82f6"]}
                    className="rounded-lg border border-gray-200"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center text-blue-600 mb-1">
                      <FiCalendar className="mr-2" />
                      <span className="font-medium">Début</span>
                    </div>
                   <p className="text-gray-800">
  {format(dateRange[0].startDate, "PPP", { locale: fr })}
</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center text-blue-600 mb-1">
                      <FiCalendar className="mr-2" />
                      <span className="font-medium">Fin</span>
                    </div>
                   <p className="text-gray-800">
  {format(dateRange[0].endDate, "PPP", { locale: fr })}
</p>
                  </div>
                </div>
              </div>
  {/* Formulaire de réservation 
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                <h2 className="text-xl font-semibold mb-4">Vos informations</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                    <input
                      type="text"
                      name="fullName"
                      value={userInfo.fullName}
                      onChange={handleUserInfoChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={userInfo.email}
                      onChange={handleUserInfoChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={userInfo.phone}
                      onChange={handleUserInfoChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                    <input
                      type="text"
                      name="address"
                      value={userInfo.address}
                      onChange={handleUserInfoChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de permis</label>
                    <input
                      type="text"
                      name="licenseNumber"
                      value={userInfo.licenseNumber}
                      onChange={handleUserInfoChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>*/}

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                <h2 className="text-xl font-semibold mb-4">Paiement</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      id="credit"
                      name="paymentMethod"
                      type="radio"
                      checked={paymentMethod === "credit"}
                      onChange={() => setPaymentMethod("credit")}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <label htmlFor="credit" className="ml-3 block text-sm font-medium text-gray-700">
                      <div className="flex items-center">
                        <FiCreditCard className="mr-2" />
                        Carte de crédit
                      </div>
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      id="cash"
                      name="paymentMethod"
                      type="radio"
                      checked={paymentMethod === "cash"}
                      onChange={() => setPaymentMethod("cash")}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <label htmlFor="cash" className="ml-3 block text-sm font-medium text-gray-700">
                      Paiement sur place
                    </label>
                  </div>
                </div>

                {paymentMethod === "credit" && (
                  <div className="mt-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de carte</label>
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date d'expiration</label>
                        <input
                          type="text"
                          placeholder="MM/AA"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                        <input
                          type="text"
                          placeholder="123"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                <h2 className="text-xl font-semibold mb-4">Récapitulatif</h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{vehicle?.prix} € x {differenceInDays(dateRange[0].endDate, dateRange[0].startDate) + 1} jours</span>
                  {vehicle?.prix !== undefined && dateRange[0].startDate && dateRange[0].endDate && (
                    <span className="font-medium">
                      {vehicle.prix * (differenceInDays(dateRange[0].endDate, dateRange[0].startDate) + 1)} €
                    </span>
                  )}
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-3">
                    <span className="text-lg font-semibold">Total</span>
                    <span className="text-lg font-bold text-blue-600">{calculateTotal()} €</span>
                  </div>
                </div>

                <div className="flex items-start">
                  <input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    required
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                  />
                  <label htmlFor="terms" className="ml-3 block text-sm text-gray-700">
                    Je reconnais avoir pris connaissance des conditions générales de location et les accepte.
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !acceptTerms}
                className={`w-full py-3 px-4 rounded-lg text-white font-medium ${isLoading || !acceptTerms ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                {isLoading ? 'Traitement...' : 'Confirmer la réservation'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationPage;