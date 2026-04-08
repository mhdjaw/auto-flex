import { useState } from "react";

export default function CreerAnnonce() {
  // Ici tu gèreras l’identification et formulaire annonce
  const [loggedIn, setLoggedIn] = useState(false);

  if (!loggedIn) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50 p-6">
        <h1 className="text-3xl font-bold mb-6">Veuillez vous identifier</h1>
        {/* Exemple simple : bouton "se connecter" */}
        <button
          className="px-6 py-3 bg-blue-900 text-white rounded-lg"
          onClick={() => setLoggedIn(true)}
        >
          Se connecter
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-white max-w-4xl mx-auto rounded shadow-lg">
      <h1 className="text-2xl font-bold mb-6">Créer une annonce de location</h1>
      <form className="space-y-4">
        <input
          type="text"
          placeholder="Modèle de la voiture"
          className="w-full px-4 py-3 border rounded"
        />
        <input
          type="number"
          placeholder="Prix par jour (€)"
          className="w-full px-4 py-3 border rounded"
        />
        <textarea
          placeholder="Description"
          className="w-full px-4 py-3 border rounded"
          rows={4}
        />
        <button
          type="submit"
          className="bg-blue-900 text-white px-6 py-3 rounded font-semibold hover:bg-blue-800"
        >
          Publier l’annonce
        </button>
      </form>
    </div>
  );
}
