import { useRef, useState } from "react";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css"; // main style file
import "react-date-range/dist/theme/default.css"; // theme css file
import { addDays } from "date-fns";
import { useRouter } from "next/router";
import { uploadImagesToCloudinary } from "../api/utils/cloudinaryUpload";
import { useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";


export default function AjoutAnnonce() {
const router = useRouter();
const { data } = router.query;
const [errors, setErrors] = useState<Record<string, string>>({});
const fileInputRef = useRef<HTMLInputElement>(null);
const [files, setFiles] = useState<File[]>([]);
const [mainPhotoIndex, setMainPhotoIndex] = useState<number | null>(null);
const [remotePhotos, setRemotePhotos] = useState<{ url: string; id: number }[]>([]);
 const [isEditMode, setIsEditMode] = useState(false);
const [annonceId, setAnnonceId] = useState<number | null>(null);

useEffect(() => {
   const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");
  if (!data) return;

  try {
    const parsedAnnonce = JSON.parse(data as string);

    setFormData({
      marque: parsedAnnonce.marque || "",
      modele: parsedAnnonce.modele || "",
      annee: parsedAnnonce.annee?.toString() || "",
      type: parsedAnnonce.type || "",
      carburant: parsedAnnonce.carburant || "",
      transmission: parsedAnnonce.transmission || "",
      kilometrage: parsedAnnonce.kilometrage || "",
      couleur: parsedAnnonce.couleur || "",
      puissance: parsedAnnonce.puissance || "",
      portes: parsedAnnonce.portes?.toString() || "",
      places: parsedAnnonce.places?.toString() || "",
      prix: parsedAnnonce.prix?.toString() || "",
      description: parsedAnnonce.description || "",
      adresse: parsedAnnonce.adresse || "",
      ville: parsedAnnonce.ville || "",
      codePostal: parsedAnnonce.codePostal || "",
      quantite: parsedAnnonce.quantite || 1,
      equipements: parsedAnnonce.equipements?.map((e: any) => e.nom || e) || [],
      consommationMoyenne: parsedAnnonce.consommationMoyenne?.toString() || "",
      emissionsCO2: parsedAnnonce.emissionsCO2?.toString() || "",
      photos: parsedAnnonce.photos?.map((e: any) => e.id || e) || [],
      photoPrincipaleIndex: parsedAnnonce.mainPhotoIndex || 0,
    });

    if (parsedAnnonce.disponibilites?.[0]) {
      setDateRange([
        {
          startDate: new Date(parsedAnnonce.disponibilites[0].startDate),
          endDate: new Date(parsedAnnonce.disponibilites[0].endDate),
          key: "selection",
        },
      ]);
    }
    setRemotePhotos(
  parsedAnnonce.photos?.map((photo: any) => ({
    url: photo.url,
    id: photo.id,
  })) || []
);

  setIsEditMode(true);
  setAnnonceId(parsedAnnonce.id);
  } catch (err) {
    console.error("Erreur de parsing :", err);
    alert("Erreur lors du chargement des données");
  }
}, [data]);

const marquesVoitures = [
  "Abarth", "Acura", "Alfa Romeo", "Aston Martin", "Audi", "BAIC", "Bentley", "BMW",
  "Borgward", "Brilliance", "Bugatti", "Buick", "BYD", "Cadillac", "Changan", "Changhe",
  "Chery", "Chevrolet", "Chrysler", "Citroën", "Cupra", "Dacia", "Daewoo", "Daihatsu",
  "Datsun", "Dodge", "Dongfeng", "DS Automobiles", "FAW", "Ferrari", "Fiat", "Fisker",
  "Ford", "Geely", "Genesis", "GMC", "Great Wall", "Haval", "Hino", "Honda", "Hongqi",
  "Hummer", "Hyundai", "Infiniti", "Isuzu", "Iveco", "JAC", "Jaguar", "Jeep", "Kia",
  "Koenigsegg", "Lada", "Lamborghini", "Lancia", "Land Rover", "Lexus", "Lincoln",
  "Lotus", "Lucid", "Mahindra", "Maserati", "Maybach", "Mazda", "McLaren", "Mercedes-Benz",
  "Mercury", "Mini", "Mitsubishi", "Nissan", "Opel", "Pagani", "Peugeot", "Polestar",
  "Pontiac", "Porsche", "Proton", "Ram", "Ravon", "Renault", "Rivian", "Rolls-Royce",
  "Rover", "Saab", "Samsung", "Saturn", "Scion", "Seat", "Škoda", "Smart", "SsangYong",
  "Subaru", "Suzuki", "Tata", "Tesla", "Toyota", "Vauxhall", "Volkswagen", "Volvo", "Wuling", "Zotye"
];


  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    marque: "",
    modele: "",
    annee: "",
    type: "",
    carburant: "",
    transmission: "",
        kilometrage: "",
    couleur: "",
    puissance: "",
    portes: "",
    places: "",
    prix: "",
    description: "",
    adresse: "",
    ville: "",
    codePostal: "",
    quantite: 1,
    equipements: [] as string[],
  consommationMoyenne: "",
  emissionsCO2: "",
  photos: [] as File[],
  photoPrincipaleIndex: 0,
  });

  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(),
      endDate: addDays(new Date(), 7),
      key: "selection",
    },
  ]);

  const equipementsOptions = [
    "Climatisation",
    "GPS",
    "Sièges chauffants",
    "Toit ouvrant",
    "Caméra de recul",
    "Régulateur de vitesse",
    "Bluetooth",
    "Chargeur USB",
    "Cuir",
    "Radar de recul",
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleEquipementChange = (equipement: string) => {
    setFormData({
      ...formData,
      equipements: formData.equipements.includes(equipement)
        ? formData.equipements.filter((e) => e !== equipement)
        : [...formData.equipements, equipement],
    });
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
      const token = localStorage.getItem("token");

  if (files.length === 0 && remotePhotos.length === 0) {
    alert("Veuillez ajouter au moins une photo");
    return;
  }

  if (mainPhotoIndex === null) {
    alert("Veuillez sélectionner une photo principale");
    return;
  }

  try {
    // Étape 1 : Upload des nouvelles images
    const uploadedUrls = await uploadImagesToCloudinary(files);

    // Étape 2 : Construction du payload
    const payload: any = {
      ...formData,
      annee: parseInt(formData.annee),
      portes: parseInt(formData.portes),
      places: parseInt(formData.places),
      prix: parseFloat(formData.prix),
      quantite: parseInt(String(formData.quantite)),
      consommationMoyenne: formData.consommationMoyenne ? parseFloat(formData.consommationMoyenne) : null,
      emissionsCO2: formData.emissionsCO2 ? parseFloat(formData.emissionsCO2) : null,
      disponibilites: [
        {
          startDate: dateRange[0].startDate,
          endDate: dateRange[0].endDate,
        },
      ],
      photos: [...remotePhotos.map(p => p.url), ...uploadedUrls],
      mainPhotoIndex: mainPhotoIndex,
    };

    if (isEditMode && annonceId) {
      payload.id = annonceId;

      const res = await fetch("/api/annonces/update", {
        method: "PUT",
         headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erreur lors de la mise à jour");
      }
 toast.success(
        <div>
          <p className="font-semibold">Annonce mise à jour avec succès !. 🎉</p>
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
    } else {
      const res = await fetch("/api/annonces/ajout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erreur lors de la création");
      }
 toast.success(
        <div>
          <p className="font-semibold">Annonce créée avec succès !. 🎉</p>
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
    }
  } catch (err: any) {
    console.error(err);
      toast.error(err.message, {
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

  const validateStep = (stepNumber: number) => {
  const newErrors: Record<string, string> = {};
  let isValid = true;

  if (stepNumber === 1) {
    const requiredFields = ["marque", "modele", "annee", "type", "carburant", "transmission", "portes", "places", "prix", "quantite"];
    requiredFields.forEach(field => {
      if (!formData[field as keyof typeof formData]) {
        newErrors[field] = "Ce champ est obligatoire";
        isValid = false;
      }
    });
  } else if (stepNumber === 2) {
    const requiredFields = ["adresse", "ville", "codePostal"];
    requiredFields.forEach(field => {
      if (!formData[field as keyof typeof formData]) {
        newErrors[field] = "Ce champ est obligatoire";
        isValid = false;
      }
    });
  }

  setErrors(newErrors);
  return isValid;
};


const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files) {
    const newFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...newFiles]);
    if (mainPhotoIndex === null && newFiles.length > 0) {
      setMainPhotoIndex(files.length);
    }
  }
};

const removeFile = (index: number) => {
  setFiles(prev => prev.filter((_, i) => i !== index));
  if (mainPhotoIndex !== null) {
    if (index === mainPhotoIndex) {
      setMainPhotoIndex(files.length > 1 ? 0 : null);
    } else if (index < mainPhotoIndex) {
      setMainPhotoIndex(mainPhotoIndex - 1);
    }
  }
};
  return (
    <div className="min-h-screen bg-gray-50">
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
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <button 
           onClick={() => router.push("/comptes/compte")}
           className="mr-4 p-2 rounded-full hover:bg-gray-100">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Créer une nouvelle annonce</h1>
        </div>

        <div className="mb-8">
          <div className="flex items-center">
            {[1, 2, 3].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    step === stepNumber
                      ? "bg-blue-600 text-white"
                      : step > stepNumber
                      ? "bg-green-100 text-green-600"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {stepNumber}
                </div>
                {stepNumber < 3 && (
                  <div
                    className={`w-16 h-1 ${
                      step > stepNumber ? "bg-green-100" : "bg-gray-200"
                    }`}
                  ></div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-500">
            <span>Informations</span>
            <span>Disponibilités</span>
            <span>Validation</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Informations du véhicule</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marque</label>
                <select
                  name="marque"
                  value={formData.marque}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Sélectionner une marque</option>
                  {marquesVoitures.map((marque) => (
                    <option key={marque} value={marque}>
                      {marque}
                    </option>
                  ))}
                </select>
              </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Modèle</label>
                  <input
                    type="text"
                    name="modele"
                    value={formData.modele}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Année</label>
                  <input
                    type="number"
                    name="annee"
                    value={formData.annee}
                    onChange={handleChange}
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type de véhicule</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Sélectionner</option>
                    <option value="Berline">Berline</option>
                    <option value="SUV">SUV</option>
                    <option value="Break">Break</option>
                    <option value="Citadine">Citadine</option>
                    <option value="Sportive">Sportive</option>
                    <option value="Utilitaire">Utilitaire</option>
                  </select>
                </div>
                    <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Couleur</label>
                  <input
                    type="number"
                    name="couleur"
                    value={formData.couleur}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Émissions CO2 (g/km)"
                  /></div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Carburant</label>
                  <select
                    name="carburant"
                    value={formData.carburant}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Sélectionner</option>
                    <option value="Essence">Essence</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electrique">Électrique</option>
                    <option value="Hybride">Hybride</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Transmission</label>
                  <select
                    name="transmission"
                    value={formData.transmission}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Sélectionner</option>
                    <option value="Manuelle">Manuelle</option>
                    <option value="Automatique">Automatique</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de portes</label>
                  <input
                    type="number"
                    name="portes"
                    value={formData.portes}
                    onChange={handleChange}
                    min="2"
                    max="5"
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de places</label>
                  <input
                    type="number"
                    name="places"
                    value={formData.places}
                    onChange={handleChange}
                    min="2"
                    max="9"
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                   <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kilometrage</label>
                  <input
                    type="number"
                    step="0.1"
                    name="kilometrage"
                    value={formData.kilometrage}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Consommation moyenne (L/100km)"
                  />
                  </div>
                     <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Consommation moyenne</label>
                  <input
                    type="number"
                    step="0.1"
                    name="consommationMoyenne"
                    value={formData.consommationMoyenne}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Consommation moyenne (L/100km)"
                  />
                  </div>
                   <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Emission de CO2</label>
                  <input
                    type="number"
                    name="emissionsCO2"
                    value={formData.emissionsCO2}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Émissions CO2 (g/km)"
                  /></div>


                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Puissance</label>
                  <input
                    type="number"
                    step="0.1"
                    name="puissance"
                    value={formData.puissance}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Consommation moyenne (L/100km)"
                  />
                  </div>
               
              </div>

              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-1">Prix par jour (€)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500">€</span>
                  </div>
                  <input
                    type="number"
                    name="prix"
                    value={formData.prix}
                    onChange={handleChange}
                    min="1"
                    className="w-full pl-8 px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>


              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Décrivez votre véhicule en détail..."
                ></textarea>
              </div>

              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantité disponible</label>
                <input
                  type="number"
                  name="quantite"
                  value={formData.quantite}
                  onChange={handleChange}
                  min="1"
                  max="20"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
                                         

              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-3">Équipements</label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {equipementsOptions.map((equipement) => (
                    <div key={equipement} className="flex items-center">
                      <input
                        type="checkbox"
                        id={`equipement-${equipement}`}
                        checked={formData.equipements.includes(equipement)}
                        onChange={() => handleEquipementChange(equipement)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor={`equipement-${equipement}`} className="ml-2 text-sm text-gray-700">
                        {equipement}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
           <button
  type="button"
  onClick={() => {
    if (validateStep(1)) setStep(2);
  }}
  className="px-6 py-3 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl hover:shadow-md transition-all font-medium"
>
  Suivant - Disponibilités
</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Disponibilités et localisation</h2>
              
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-3">Périodes de disponibilité</label>
                <div className="flex justify-center">
                  <DateRange
                    editableDateInputs={true}
                    onChange={(item: any) => setDateRange([item.selection])}
                    moveRangeOnFirstSelection={false}
                    ranges={dateRange}
                    minDate={new Date()}
                    rangeColors={["#3b82f6"]}
                    className="rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                  <input
                    type="text"
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
                  <input
                    type="text"
                    name="ville"
                    value={formData.ville}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Code postal</label>
                  <input
                    type="text"
                    name="codePostal"
                    value={formData.codePostal}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

     <div className="mb-8">
  <label className="block text-sm font-medium text-gray-700 mb-1">Photos du véhicule</label>

  {/* Affichage des photos distantes */}
  {(remotePhotos.length > 0 || files.length > 0) && (
    <div className="mb-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {/* Photos distantes */}
        {remotePhotos.map((photo, index) => (
          <div key={`remote-${index}`} className="relative group">
            <div className={`aspect-w-16 aspect-h-9 overflow-hidden rounded-lg border-2 ${mainPhotoIndex === index ? 'border-blue-500' : 'border-gray-200'}`}>
              <img
                src={photo.url}
                alt={`Photo ${index + 1}`}
                className="object-cover w-full h-full"
              />
            </div>
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => setMainPhotoIndex(index)}
                className="bg-blue-500 text-white p-1 rounded-full mr-1"
                title="Définir comme photo principale"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </button>
                  <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="bg-red-500 text-white p-1 rounded-full"
                  title="Supprimer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              {/* Tu peux ajouter ici un bouton de suppression pour les remotePhotos si tu le veux */}
            </div>
            {mainPhotoIndex === index && (
              <div className="absolute bottom-1 left-1 bg-blue-500 text-white text-xs px-1 rounded">
                Principale
              </div>
            )}
          </div>
        ))}

        {/* Photos locales */}
        {files.map((file, index) => {
          const overallIndex = remotePhotos.length + index;
          return (
            <div key={`local-${index}`} className="relative group">
              <div className={`aspect-w-16 aspect-h-9 overflow-hidden rounded-lg border-2 ${mainPhotoIndex === overallIndex ? 'border-blue-500' : 'border-gray-200'}`}>
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Preview ${index + 1}`}
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => setMainPhotoIndex(overallIndex)}
                  className="bg-blue-500 text-white p-1 rounded-full mr-1"
                  title="Définir comme photo principale"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="bg-red-500 text-white p-1 rounded-full"
                  title="Supprimer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {mainPhotoIndex === overallIndex && (
                <div className="absolute bottom-1 left-1 bg-blue-500 text-white text-xs px-1 rounded">
                  Principale
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  )}

  {/* Ajout de nouvelles photos */}
  <div
    className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer"
    onClick={() => fileInputRef.current?.click()}
  >
    <div className="space-y-1 text-center">
      <svg
        className="mx-auto h-12 w-12 text-gray-400"
        stroke="currentColor"
        fill="none"
        viewBox="0 0 48 48"
        aria-hidden="true"
      >
        <path
          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex text-sm text-gray-600">
        <span className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
          Uploader des fichiers
        </span>
        <p className="pl-1">ou glisser-déposer</p>
      </div>
      <p className="text-xs text-gray-500">PNG, JPG jusqu'à 10MB</p>
    </div>
    <input
      id="file-upload"
      name="file-upload"
      type="file"
      className="sr-only"
      multiple
      accept="image/*"
      ref={fileInputRef}
      onChange={handleFileChange}
    />
  </div>
</div>



              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                >
                  Retour
                </button>
               <button
  type="button"
  onClick={() => {
    if (validateStep(2)) setStep(3);
  }}
  className="px-6 py-3 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl hover:shadow-md transition-all font-medium"
>
  Suivant - Validation
</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Validation de l'annonce</h2>
              
              <div className="mb-8 p-6 bg-blue-50 rounded-xl border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-800 mb-3">Vérifiez votre annonce</h3>
                <p className="text-gray-700">
                  Avant de publier votre annonce, vérifiez que toutes les informations sont correctes. Une fois publiée,
                  vous pourrez toujours la modifier ultérieurement.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Détails du véhicule</h3>
                  <div className="space-y-3">
                    <InfoLinePreview label="Marque" value={formData.marque} />
                    <InfoLinePreview label="Modèle" value={formData.modele} />
                    <InfoLinePreview label="Année" value={formData.annee} />
                    <InfoLinePreview label="Type" value={formData.type} />
                    <InfoLinePreview label="Carburant" value={formData.carburant} />
                    <InfoLinePreview label="Transmission" value={formData.transmission} />
                    <InfoLinePreview label="Portes" value={formData.portes} />
                    <InfoLinePreview label="Places" value={formData.places} />
                    <InfoLinePreview label="Prix/jour" value={`${formData.prix} €`} />
                    <InfoLinePreview label="Quantité" value={formData.quantite.toString()} />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Disponibilités et localisation</h3>
                  <div className="space-y-3">
                    <InfoLinePreview
                      label="Période"
                      value={`${dateRange[0].startDate?.toLocaleDateString()} au ${dateRange[0].endDate?.toLocaleDateString()}`}
                    />
                    <InfoLinePreview label="Adresse" value={formData.adresse} />
                    <InfoLinePreview label="Ville" value={formData.ville} />
                    <InfoLinePreview label="Code postal" value={formData.codePostal} />
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-4">Équipements</h3>
                  <div className="flex flex-wrap gap-2">
                    {formData.equipements.length > 0 ? (
                      formData.equipements.map((equipement) => (
                        <span key={equipement} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                          {equipement}
                        </span>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">Aucun équipement sélectionné</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700 whitespace-pre-line">
                  {formData.description || "Aucune description fournie"}
                </p>
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl hover:shadow-md transition-all font-medium"
                >
                  Publier l'annonce
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

function InfoLinePreview({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}