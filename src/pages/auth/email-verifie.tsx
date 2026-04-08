import Link from 'next/link';

export default function EmailVerifie() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 to-green-100 p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center border border-green-100">
        {/* Icône de vérification animée */}
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center animate-pulse">
              <svg 
                className="w-12 h-12 text-green-600 animate-bounce" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M5 13l4 4L19 7" 
                />
              </svg>
            </div>
            <div className="absolute inset-0 rounded-full border-4 border-green-200 border-t-green-500 animate-spin"></div>
          </div>
        </div>

        {/* Titre avec effet de gradient */}
        <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-600">
          Email vérifié avec succès !
        </h1>

        {/* Confettis visuels */}
        <div className="flex justify-center space-x-2 mb-6">
          {['🎉', '✨', '🌟', '🥳'].map((emoji, i) => (
            <span 
              key={i} 
              className="text-2xl opacity-0 animate-fade-in"
              style={{ animationDelay: `${i * 0.2}s` }}
            >
              {emoji}
            </span>
          ))}
        </div>

        {/* Message */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          Félicitations ! Votre adresse email a été vérifiée avec succès. Vous pouvez maintenant profiter de toutes les fonctionnalités de notre plateforme.
        </p>

        {/* Bouton avec effet hover - Version corrigée */}
        <Link
          href="/auth/login"
          className="
            inline-block px-8 py-3 
            bg-gradient-to-r from-green-500 to-emerald-600 
            text-white font-medium rounded-lg 
            shadow-md hover:shadow-lg 
            transform hover:-translate-y-1 
            transition-all duration-300
            relative overflow-hidden
            group
          "
        >
          <span className="relative z-10">Accéder à mon compte</span>
          <span className="
            absolute inset-0 bg-gradient-to-r from-emerald-600 to-green-500
            opacity-0 group-hover:opacity-100 transition-opacity duration-300
          "></span>
        </Link>

        {/* Message secondaire */}
        <p className="mt-6 text-sm text-gray-500">
          Vous allez être redirigé automatiquement dans <span className="font-bold">5 secondes</span>...
        </p>
      </div>
    </div>
  );
}