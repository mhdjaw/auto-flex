import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { FiKey, FiArrowRight, FiClock } from 'react-icons/fi';

export default function VerifyCode() {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
  const [timeLeft, setTimeLeft] = useState(900); // 5 minutes en secondes
  const router = useRouter();
  const { email } = router.query;

useEffect(() => {
  if (!email) {
    router.push('/forgot-password');
    return;
  }

  let timer: NodeJS.Timeout;
  
  if (timeLeft > 0) {
    timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
  }

  return () => {
    if (timer) clearInterval(timer);
  };
}, [timeLeft, email, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/users/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
    
      if (!res.ok) throw new Error(data.message || 'Erreur lors de l’envoi du code');


router.push(`/forgot-password/reset-password?email=${encodeURIComponent(email as string)}&code=${code}`);

    }  catch (err) {
  setError(err instanceof Error ? err.message : "Code Invalide");
} finally {
      setIsLoading(false);
    }
  };

  const resendCode = async () => {
    try {
      await fetch('/api/users/forget-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setTimeLeft(300); // Réinitialiser le timer
    }  catch (err) {
  setError(err instanceof Error ? err.message : "Erreur lors de l'envoi du code");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-xl shadow-lg p-8"
      >
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800">Vérification du code</h2>
          <p className="text-gray-600 mt-2">
            Entrez le code à 6 chiffres envoyé à {email}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
              Code de vérification
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiKey className="text-gray-400" />
              </div>
              <input
                id="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div className="flex items-center mt-2 text-sm text-gray-500">
              <FiClock className="mr-1" />
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || timeLeft <= 0}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center transition duration-200 disabled:bg-gray-400"
          >
            {isLoading ? 'Vérification...' : 'Vérifier le code'}
            <FiArrowRight className="ml-2" />
          </button>

          {timeLeft <= 0 && (
            <button
              type="button"
              onClick={resendCode}
              className="w-full text-blue-600 hover:text-blue-800 py-2 px-4 rounded-lg font-medium text-sm"
            >
              Renvoyer le code
            </button>
          )}
        </form>
      </motion.div>
    </div>
  );
}