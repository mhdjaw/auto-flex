import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import EditUserModal from "./edit";
import ChangePasswordModal from "./passwordedit";
import toast, { Toaster } from "react-hot-toast";
import type { Annonce, User } from '../../type/annonce'; // ou chemin relatif adapté
import { Reservation } from "@/type/reservations";
import { useRef } from "react";
import { uploadImagesToCloudinary } from "../api/utils/cloudinaryUpload";


export default function CompteLoueur() {
  const router = useRouter();
  const [section, setSection] = useState("annonces");
    const [reservationFilter, setReservationFilter] = useState<"mes-reservations" | "sur-mes-annonces">("mes-reservations");
const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [loading, setLoading] = useState(true);
    const [pickup, setpickup] = useState(false);
    
  const now = new Date();
    const [mesReservations, setMesReservations] = useState<Reservation[]>([]);
  const [reservationsMesAnnonces, setReservationsMesAnnonces] = useState<Reservation[]>([]);
  const photoInputRef = useRef<HTMLInputElement>(null);
const [formData, setFormData] = useState<any>({
    marque: "",
    modele: "",
    annee: "",
    disponibilites: [],
    equipements: [],
    photos: [],
  });
  const handleSavePassword = async ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/users/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Échec du changement de mot de passe");
      }
      


      setShowPasswordModal(false);
    } catch (error: any) {
      toast.error(error.message || "Erreur lors du changement de mot de passe");
    }
  };


 const handleSaveUser = async (updatedData: any) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/users/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(updatedData)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setShowEditModal(false);
        
        window.dispatchEvent(new CustomEvent("authChange", {
          detail: {
            isLoggedIn: true,
            user: updatedUser
          }
        }));

        toast.success("Profil mis à jour avec succès !");
      } else {
        const error = await response.json();
        toast.error(error.message || "Échec de la mise à jour");
      }
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de la mise à jour");
    }
  };
  const [isEditing, setIsEditing] = useState(false);


const handleEdit = (annonce: Annonce) => {
  router.push({
    pathname: `/annonces/ajoutannonce`,
    query: { data: JSON.stringify(annonce) }, // Attention : serialization
  });
};


const handleDelete = async (annonceId: string | number) => {
  const confirmation = window.confirm("Es-tu sûr de vouloir supprimer cette annonce ?");

  if (!confirmation) return;

  try {
    const response = await fetch(`/api/annonces/delete?id=${annonceId}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || "Erreur lors de la suppression");
    }

    toast.success("Annonce supprimée !");
    fetchAnnonces(); // 🔁 Recharge la liste après suppression

    // Optionnel : rafraîchir la liste ou rediriger
    // router.push('/mes-annonces');
    // ou
    // reloadAnnonces(); // fonction locale qui recharge les annonces
  } catch (error: any) {
    console.error("Erreur suppression :", error);
    toast.error("Erreur suppression :", error);
  }
};

const fetchReservations = async (type: "mes-reservations" | "sur-mes-annonces") => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`/api/reservations/user?type=${type}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Erreur lors de la récupération des réservations");
    }

    if (type === "mes-reservations") {
      setMesReservations(data);
    } else {
      setReservationsMesAnnonces(data);
    }
  } catch (err) {
    console.error("Erreur fetchReservations:", err);
  }
};


 const handleCancelReservation = async (reservationId: number) => {
    // Implémentez l'annulation de réservation
  };

  const handleAcceptReservation = async (reservationId: number) => {
    // Implémentez l'acceptation de réservation
  };

  const handleDeclineReservation = async (reservationId: number) => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`/api/reservations/cancelled`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reservationId }), // 👈 Ici on utilise le vrai ID
    });

    const data = await res.json();

    if (res.ok) {
          toast.success("Réservation annulée :", data);
      await fetchReservations(reservationFilter);

      // 👉 Tu peux aussi rafraîchir la liste ou mettre à jour l'état local ici
    } else {
      console.error("Erreur annulation :", data.message);
    }

  } catch (err) {
    toast.error("Erreur lors de la mise à jour. Veuillez réessayer.");

  }
};


/*const handleEdit = async (annonceId: string | number) => {
    try {
      const response = await fetch(`/api/annonces/getannonceID/${annonceId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) throw new Error('Erreur lors de la récupération');

      const annonceData = await response.json();

      setFormData({
        marque: annonceData.marque,
        modele: annonceData.modele,
        annee: annonceData.annee.toString(),
        disponibilites: annonceData.disponibilites,
        equipements: annonceData.equipements.map((e: any) => e.id),
        photos: annonceData.photos,
      });

      setIsEditing(true);

    } catch (error) {
      console.error("Erreur:", error);
      alert("Impossible de charger l'annonce pour modification");
    }
  };
*/
const fetchAnnonces = async () => {
  try {
          const token = localStorage.getItem("token");
    const res = await fetch("/api/annonces/getannonce", {
 headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
    });

    const data = await res.json();
    console.log("DATA REÇUE:", data);
    setAnnonces(data.annonces);
  } catch (err) {
    console.error("Erreur fetchAnnonces:", err);
  } finally {
    setLoading(false);
  }
};
async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast.error("Veuillez sélectionner un fichier image valide.");
    return;
  }

  try {
    const uploadedUrls = await uploadImagesToCloudinary([file]);
    const imageUrl = uploadedUrls[0];

    if (!imageUrl) {
      throw new Error("Aucune URL retournée par Cloudinary");
    }

    const response = await fetch("/api/users/changephoto", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ imageUrl }),
    });

    if (!response.ok) {
      throw new Error("Erreur lors de la mise à jour de la photo");
    }

    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, photoProfil: imageUrl };
    });

    toast.success("Photo de profil mise à jour avec succès !");
    fetchUserData();
  } catch (error) {
    console.error(error);
    toast.error("Erreur lors de l’envoi de la photo. Veuillez réessayer.");
  }
}

async function fetchUserData() {
  try {
    const response = await fetch("/api/users/getUser", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      throw new Error("Erreur lors de la récupération des données utilisateur");
    }

    const userData = await response.json();
    setUser(userData);
  } catch (error) {
    console.error("fetchUserData error:", error);
    return null;
  }
}

useEffect(() => {
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  const init = async () => {
    await fetchAnnonces(); // 👈 Appel de l'API des annonces (déjà dans ton code)

    if (token && storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setIsLoggedIn(true);
      setIsEmailVerified(parsedUser.estValide === true);
fetchUserData();
      // Appel API de réservation selon le filtre sélectionné
      await fetchReservations(reservationFilter);
    }
  };

  init();

  const handleAuthChange = (e: CustomEvent) => {
    setIsLoggedIn(e.detail.isLoggedIn);
    setUser(e.detail.user || null);
    setIsEmailVerified(e.detail.user?.estValide === true);
  };

  window.addEventListener("authChange", handleAuthChange as EventListener);
  return () => {
    window.removeEventListener("authChange", handleAuthChange as EventListener);
  };
}, [reservationFilter]); // 

  const renderContent = () => {
    switch (section) {
    case "informations":
 return (
    <div className="bg-white rounded-2xl shadow-soft p-8 max-w-2xl border border-gray-100">
       <Toaster 
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />

      {/* Ajout des alertes en haut de la section */}
      {!isEmailVerified && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start">
          <svg className="w-5 h-5 text-yellow-500 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <h4 className="font-medium text-yellow-800">Email non vérifié</h4>
            <p className="text-sm text-yellow-700 mt-1">Veuillez vérifier votre adresse email pour accéder à toutes les fonctionnalités. Un lien de vérification a été envoyé à votre adresse email.</p>
            <button className="mt-2 text-sm font-medium text-yellow-700 hover:text-yellow-800 underline">
              Renvoyer le lien de vérification
            </button>
          </div>
        </div>
      )}
      
      {(user && (!user.numero_telephone || !user.adresse)) && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start">
          <svg className="w-5 h-5 text-orange-500 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <h4 className="font-medium text-orange-800">Informations manquantes</h4>
            <p className="text-sm text-orange-700 mt-1">
              {!user.numero_telephone && !user.adresse 
                ? "Votre numéro de téléphone et votre adresse sont manquants." 
                : !user.numero_telephone 
                  ? "Votre numéro de téléphone est manquant." 
                  : "Votre adresse est manquante."}
              Ces informations sont nécessaires pour publier des annonces.
            </p>
          </div>
        </div>
      )}

  <div className="flex justify-between items-center mb-8">
  <div className="flex items-center space-x-4">
    {/* Photo de profil */}
    <div className="relative group">
      <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-200">
        <img 
          src={user?.photoProfil || ''} 
          alt="Profil" 
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = '/default-avatar.png';
          }}
        />
      </div>
      <button 
        onClick={() => photoInputRef.current?.click()}
        className="absolute -bottom-2 -right-2 bg-blue-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
        title="Changer la photo"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
      <input 
        ref={photoInputRef}
        type="file" 
        accept="image/*"
        className="hidden"
        onChange={handlePhotoChange}
      />
    </div>
    <h2 className="text-2xl font-bold text-gray-900">Mes informations</h2>
  </div>

  <button 
    onClick={() => setShowEditModal(true)}
    className="px-4 py-2 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl hover:shadow-md transition-all text-sm font-medium flex items-center"
  >
    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
    Modifier
  </button>

  {showEditModal && (
    <EditUserModal 
      user={user} 
      onClose={() => setShowEditModal(false)} 
      onSave={handleSaveUser} 
    />
  )}
</div>
      <div className="space-y-5">
        <InfoLine label="Nom complet" value={`${user?.prenom || ""} ${user?.nom || "Non renseigné"}`.trim()} />
        <InfoLine 
          label="Email" 
          value={
            <div className="flex items-center">
              <span>{user?.email || "Non renseigné"}</span>
              {isEmailVerified ? (
                <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded-full flex items-center">
                  <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Vérifié
                </span>
              ) : (
                <span className="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded-full flex items-center">
                  <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Non vérifié
                </span>
              )}
            </div>
          } 
        />
        <InfoLine 
          label="Téléphone" 
          value={user?.numero_telephone || <span className="text-orange-500">Non renseigné</span>} 
        />
        <InfoLine 
          label="Adresse"  
          value={user?.adresse || <span className="text-orange-500">Non renseignée</span>} 
        />
        
        <div className="pt-5 mt-5 border-t border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Changer le mot de passe</h3>
          <button 
            onClick={() => setShowPasswordModal(true)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all text-sm font-medium"
          >
            Modifier le mot de passe
          </button>

          {showPasswordModal && (
            <ChangePasswordModal 
              onClose={() => setShowPasswordModal(false)} 
              onSave={handleSavePassword} 
            />
          )}
        </div>
      </div>
    </div>
  );
      case "documents":
        return (
          <div className="bg-white rounded-2xl shadow-soft p-8 max-w-2xl border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Mes documents</h2>
            
            <div className="mb-8 p-5 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200">
              <div className="flex items-center text-blue-800 mb-2">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2h-1V9z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">Statut de vérification</span>
              </div>
              <p className="text-gray-700">Pièce d'identité et permis en attente de validation.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
              <DocumentCard 
                title="Permis de conduire" 
                status="En attente" 
                icon={
                  <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                }
              />
              <DocumentCard 
                title="Carte d'identité" 
                status="En attente" 
                icon={
                  <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                  </svg>
                }
              />
            </div>
            
            <button className="w-full px-5 py-3 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl hover:shadow-md transition-all font-medium flex items-center justify-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Télécharger un document
            </button>
          </div>
        );
      case "annonces":
        return (
          <div className="max-w-6xl space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Mes annonces</h2>
                <p className="text-gray-500">Gérez vos véhicules en location</p>
              </div>
            <button 
  onClick={() => router.push("/annonces/ajoutannonce")}
  disabled={!user?.numero_telephone || !user?.adresse || !isEmailVerified}
  className={`px-5 py-2.5 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl hover:shadow-md transition-all flex items-center ${
    (!user?.numero_telephone || !user?.adresse || !isEmailVerified) ? "opacity-50 cursor-not-allowed" : ""
  }`}
  title={
    !user?.numero_telephone || !user?.adresse || !isEmailVerified
      ? "Complétez vos informations et vérifiez votre email pour publier une annonce"
      : ""
  }
>
  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
  </svg>
  Ajouter une annonce
</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {annonces.map((car) => {
    const isAvailable = car.disponibilites.some(({ startDate, endDate }) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return now >= start && now <= end;
});
    const mainPhoto = car.photos?.find(photo => photo.isMain)?.url || "/default-car.jpg";
    const statut = isAvailable ? "Disponible" : "Indisponible";
const couleurStatut = isAvailable ? "bg-green-500" : "bg-red-500";

    return (
      <div key={car.id} className="bg-white rounded-2xl shadow-soft overflow-hidden hover:shadow-md transition-all border border-gray-100">
        <div className="relative h-48">
          <img src={mainPhoto} alt={car.modele} className="w-full h-full object-cover" />
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold shadow-xs">
            {car.prix}€/jour
          </div>
          <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold text-white ${couleurStatut} shadow-xs`}>
            {statut}
          </div>
        </div>

        <div className="p-5">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900">{car.modele}</h3>
              <p className="text-gray-500 text-sm flex items-center mt-1">
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {car.ville}
              </p>
            </div>
            <div className="flex items-center bg-blue-50 px-2 py-1 rounded-lg">
              <svg className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="ml-1 text-gray-800 font-medium">{car.note || "non noté"}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {(car.equipements || []).map((feature, index) => (
              <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                {feature.nom}
              </span>
            ))}
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-gray-100">
            <div className="text-sm text-gray-500">
              <span className="font-medium text-gray-700">{car.nombrelocation || 0}</span> locations
            </div>
            <div className="flex space-x-2">
                    <button 
    onClick={() => handleEdit(car)}
          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
              <button 
              onClick={() => handleDelete(car.id)}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                {/* Supprimer */}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  })}
</div>

          </div>
        );
      case "supprimer":
        return (
          <div className="max-w-xl bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
            <div className="flex items-start">
              <div className="flex-shrink-0 p-3 bg-red-100 rounded-xl">
                <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="ml-5">
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Supprimer mon compte</h2>
                <p className="text-gray-600 mb-6">
                  Cette action est irréversible. Toutes vos données, annonces et historiques seront définitivement supprimés.
                </p>
                <div className="space-y-3">
                  <button className="w-full px-6 py-3.5 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-xl hover:shadow-md transition-all font-semibold">
                    Confirmer la suppression
                  </button>
                  <button 
                    onClick={() => setSection("informations")}
                    className="w-full px-6 py-3.5 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
        case "reservations":
        return (
          <div className="max-w-6xl space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Mes réservations</h2>
                <p className="text-gray-500">Gérez vos réservations et locations</p>
              </div>
            </div>

            <div className="flex space-x-3 mb-6">
              <button
                onClick={() => setReservationFilter("mes-reservations")}
                className={`px-4 py-2 rounded-xl transition-all ${
                  reservationFilter === "mes-reservations"
                    ? "bg-blue-500 text-white shadow-md"
                    : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                }`}
              >
                Mes réservations
              </button>
              <button
                onClick={() => setReservationFilter("sur-mes-annonces")}
                className={`px-4 py-2 rounded-xl transition-all ${
                  reservationFilter === "sur-mes-annonces"
                    ? "bg-blue-500 text-white shadow-md"
                    : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                }`}
              >
                Réservations sur mes annonces
              </button>
            </div>

            {reservationFilter === "mes-reservations" ? (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">Vos réservations</h3>
                {mesReservations.length === 0 ? (
                  <div className="bg-white rounded-2xl shadow-soft p-8 text-center border border-gray-100">
                    <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="mt-3 text-gray-500">Vous n'avez pas encore fait de réservation</p>
                    <button 
                      onClick={() => router.push("/annonces")}
                      className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all"
                    >
                      Trouver un véhicule
                    </button>
                  </div>
                ) : (
                  mesReservations.map((reservation) => (
                    <ReservationCard 
                      key={reservation.id}
                      reservation={reservation}
                      type="client"
                      onCancel={() => handleCancelReservation(reservation.id)}
                    />
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">Réservations sur vos annonces</h3>
                {reservationsMesAnnonces.length === 0 ? (
                  <div className="bg-white rounded-2xl shadow-soft p-8 text-center border border-gray-100">
                    <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="mt-3 text-gray-500">Aucune réservation sur vos annonces pour le moment</p>
                  </div>
                ) : (
                  reservationsMesAnnonces.map((reservation) => (
                    <ReservationCard 
                      key={reservation.id}
                      reservation={reservation}
                      type="proprietaire"
                      onAccept={() => handleAcceptReservation(reservation.id)}
                      onDecline={() => handleDeclineReservation(reservation.id)}
                    />
                  ))
                )}
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-white shadow-sm p-6 flex flex-col border-r border-gray-200">
        <div className="flex items-center mb-8">
          <div className="relative">
            <img
               src={user?.photoProfil|| "/pp.jpg"}
              alt=""
              className="w-12 h-12 rounded-full object-cover mr-3 border-2 border-white shadow-xs"
            />
            <div className="absolute bottom-0 right-2 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <div>
            <h2 className="font-bold text-gray-900">{user?.nom || "Utilisateur"}</h2>
            <p className="text-sm text-gray-500">{user?.role || "Propriétaire vérifié"}</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          <MenuButton
            isActive={section === "informations"}
            onClick={() => setSection("informations")}
            label="Mes informations"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            }
          />
          <MenuButton
            isActive={section === "documents"}
            onClick={() => setSection("documents")}
            label="Mes documents"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
          />
          <MenuButton
            isActive={section === "annonces"}
            onClick={() => setSection("annonces")}
            label="Mes annonces"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            }
          />
          <MenuButton
            isActive={section === "reservations"}
            onClick={() => setSection("reservations")}
            label="Mes reservations"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            }
          />
          <div className="mt-auto pt-4 border-t border-gray-200">
            <MenuButton
              isActive={section === "supprimer"}
              onClick={() => setSection("supprimer")}
              label="Supprimer mon compte"
              danger
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              }
            />
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-auto bg-gradient-to-br from-gray-50 to-gray-100/50">
        {renderContent()}
      </main>
    </div>
  );
}

function MenuButton({ isActive, onClick, label, icon, danger = false }: { 
  isActive: boolean; 
  onClick: () => void; 
  label: string; 
  icon?: React.ReactNode;
  danger?: boolean 
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center px-4 py-3 rounded-xl font-medium text-sm transition-all
        ${danger ? "text-red-600 hover:bg-red-50" : "text-gray-600 hover:bg-blue-50 hover:text-blue-600"}
        ${isActive ? (danger ? "bg-red-50 text-red-700 font-semibold" : "bg-blue-50 text-blue-700 font-semibold") : ""}
        group
      `}
    >
      <span className={`mr-3 ${isActive && !danger ? "text-blue-500" : ""} ${!isActive && !danger ? "text-gray-400 group-hover:text-blue-500" : ""}`}>
        {icon}
      </span>
      {label}
      {isActive && (
        <span className={`ml-auto w-1.5 h-1.5 rounded-full ${danger ? "bg-red-500" : "bg-blue-500"}`}></span>
      )}
    </button>
  );
}

function DocumentCard({ title, status, icon }: { title: string; status: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 transition-all">
      <div className="p-3 bg-blue-50 rounded-xl mr-4">
        {icon}
      </div>
      <div>
        <h3 className="font-medium text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500">{status}</p>
      </div>
    </div>
  );
}

function InfoLine({ label, value }: { label: string; value: string | React.ReactNode }) {
  return (
    <div className="flex items-center py-3 border-b border-gray-100 last:border-0">
      <div className="w-40 text-gray-500 font-medium">{label}</div>
      <div className="text-gray-800">{value}</div>
    </div>
  );
}



function ReservationCard({ 
  reservation, 
  type, 
  onCancel, 
  onAccept, 
  onDecline 
}: { 
  reservation: Reservation; 
  type: "client" | "proprietaire";
  onCancel?: () => void;
  onAccept?: () => void;
  onDecline?: () => void;
}) {
 const startDate = new Date(reservation.startDate);
const endDate = new Date(reservation.endDate);
const isWithin24Hours = (startDate.getTime() - new Date().getTime()) <= 24 * 60 * 60 * 1000;
const [isModalOpen, setIsModalOpen] = useState(false);
  const [reservationCode, setReservationCode] = useState('');
const CODE_LENGTH = 6;

  const handleConfirmPickup = () => {
    if (isWithin24Hours) {
      setIsModalOpen(true);
    } else {
      // Logique normale si pas dans les 24h
      console.log("Confirmation de prise en main normale");
    }
  };

  const handleSubmitCode = async () => {
  try {
    const token = localStorage.getItem("token");
    const reservationId = reservation.id
          console.log(reservationId,reservationCode);

    const res = await fetch("/api/reservations/in_progress", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reservationId, reservationCode }),
    });

    const data = await res.json();
    if (res.ok) {
      console.log("Réservation passée à in_progress :", data);
      setIsModalOpen(false);
      toast.success("Réservation passée à in_progress:",data);

    } else {
      toast.error(data.message || "Erreur lors du changement de mot de passe");

    }
  } catch (err) {
    console.error("Erreur confirmation pickup :", err);
    toast.error("Erreur lors de la confirmation de la prise");
  }
  };
const statusColor = {
  'pending': 'bg-yellow-100 text-yellow-800',
  'confirmed': 'bg-green-100 text-green-800',
  'in_progress': 'bg-blue-100 text-blue-800',
  'completed': 'bg-gray-200 text-gray-900',
  'cancelled': 'bg-red-100 text-red-800',
}[reservation.status] || 'bg-gray-100 text-gray-800';
 return (
    <>
      <div className="bg-white rounded-2xl shadow-soft overflow-hidden border border-gray-100 hover:shadow-md transition-all">
         <Toaster 
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
        <div className="p-5">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
            <div className="flex items-start gap-4">
              <img 
                src={reservation.annonce.photos[0]?.url || "/default-car.jpg"} 
                alt={reservation.annonce.modele}
                className="w-24 h-24 rounded-xl object-cover"
              />
              <div>
                <h3 className="font-bold text-gray-900">{reservation.annonce.marque} {reservation.annonce.modele}</h3>
                <p className="text-gray-500 text-sm mt-1">
                  {reservation.annonce.ville}
                </p>
                <div className="flex items-center mt-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${statusColor} font-medium`}>
                    {reservation.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <div className="text-lg font-bold text-gray-900">
                {reservation.totalPrice} €
              </div>
              <div className="text-sm text-gray-500">
                {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
              </div>
              {type === "proprietaire" && reservation.status === "confirmed" && (
                <div className="flex space-x-2 mt-3">
                  <button 
                    onClick={handleConfirmPickup}
                    className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-all"
                  >
                    Confirmer la prise
                  </button>
                  <button 
                    onClick={onDecline}
                    className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-all"
                  >
                    Annuler
                  </button>
                </div>
              )}
            </div>
          </div>

          {type === "proprietaire" && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center">
                <img 
                  src={reservation.user.photoProfil || "/default-avatar.jpg"} 
                  alt={reservation.user.nom}
                  className="w-8 h-8 rounded-full mr-2"
                />
                <span className="text-sm text-gray-700">
                  Réservé par {reservation.user.prenom} {reservation.user.nom}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal pour la confirmation de prise */}
   {isModalOpen && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 py-6">
    <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-5xl relative animate-fadeIn">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-2xl font-extrabold text-gray-900">Vérification avant remise du véhicule</h3>
          <p className="text-sm text-gray-500 mt-1">Confirmez l'identité et saisissez le code reçu par le locataire.</p>
        </div>
        <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Photo */}
        <div className="lg:col-span-1">
          <div className="relative group overflow-hidden rounded-xl shadow-lg border">
            <img
              src={reservation.user.photoProfil || "/default-avatar.jpg"}
              alt={`${reservation.user.nom}`}
              className="w-full h-80 object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-white bg-opacity-90 p-4 rounded-lg text-center text-gray-800 text-sm">
                Vérifiez avec la pièce d'identité
              </div>
            </div>
          </div>
          <p className="text-center text-xs text-gray-500 mt-2">
            Comparez avec la pièce présentée
          </p>
        </div>

        {/* Informations utilisateur */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-blue-50 rounded-xl p-6 space-y-4">
            <h4 className="text-blue-800 font-bold text-lg flex items-center">
              <svg className="h-5 w-5 mr-2" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Informations du locataire
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h5 className="text-sm font-semibold text-gray-700">Identité</h5>
                <p className="text-base font-medium">{reservation.user.prenom} {reservation.user.nom}</p>
                <p className="text-xs text-gray-500 mt-1">Profil : {reservation.user.estValide ? "Validé" : "Non validé"}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h5 className="text-sm font-semibold text-gray-700">Coordonnées</h5>
                <p className="text-sm text-gray-600">{reservation.user.email}</p>
                <p className="text-sm text-gray-600 mt-1">{reservation.user.numero_telephone}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h5 className="text-sm font-semibold text-gray-700">Pièce d'identité</h5>
                <p className="text-sm">Type : {reservation.user.typePieceIdentite || '—'}</p>
                <p className="text-sm">N° : {reservation.user.numeroPieceIdentite || '—'}</p>
                <p className="text-xs text-gray-500">Expire le : {reservation.user.dateExpirationPiece || '—'}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h5 className="text-sm font-semibold text-gray-700">Permis de conduire</h5>
                <p className="text-sm">N° : {reservation.user.numeroPermis || '—'}</p>
                <p className="text-xs text-gray-500">Expire le : {reservation.user.dateExpirationPermis || '—'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Code de retrait */}
        <div className="lg:col-span-1">
          <div className="bg-green-50 rounded-xl p-6 h-full flex flex-col justify-between shadow">
            <div>
              <h4 className="text-green-800 font-bold text-lg mb-4 flex items-center">
                <svg className="h-5 w-5 mr-2" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Code de retrait
              </h4>
              <p className="text-sm text-gray-600 mb-4">Saisissez le code de sécurité reçu par le locataire :</p>
              <input
                type="text"
                value={reservationCode}
                onChange={(e) => setReservationCode(e.target.value)}
                placeholder="******"
                maxLength={6}
                inputMode="numeric"
                pattern="[0-9]*"
                className="w-full text-center text-2xl font-mono tracking-widest px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <button
              onClick={handleSubmitCode}
              disabled={!reservationCode || reservationCode.length !== 6}
              className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium text-lg flex items-center justify-center disabled:opacity-50 transition-all"
            >
              <svg className="h-5 w-5 mr-2" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Valider la remise
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
)}

    </>
  );
}