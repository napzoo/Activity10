import React, { useState } from 'react';
import { Mail, CheckCircle } from 'lucide-react';

interface EventConfirmationPageProps {
  registrationId: number;
  email: string;
  eventName: string;
  onConfirmed: () => void;
}

const EventConfirmationPage: React.FC<EventConfirmationPageProps> = ({ 
  registrationId, 
  email, 
  eventName,
  onConfirmed 
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!code || code.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/attendee/events/confirm-registration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ registrationId, code }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Confirmation failed');
      }

      setSuccess(true);
      
      // Wait 2 seconds then call onConfirmed
      setTimeout(() => {
        onConfirmed();
      }, 2000);

    } catch (err: any) {
      setError(err.message || 'Confirmation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-green-600 p-3 rounded-full">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Registration Confirmed!
          </h1>
          <p className="text-gray-600 mb-4">
            You're all set for <strong>{eventName}</strong>
          </p>
          <p className="text-sm text-gray-500">
            Redirecting you back...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="flex justify-center mb-6">
          <div className="bg-blue-600 p-3 rounded-full">
            <Mail className="w-8 h-8 text-white" />
          </div>
        </div>
        
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">
          Confirm Your Registration
        </h1>
        <p className="text-center text-gray-600 mb-2">
          We've sent a 6-digit confirmation code to
        </p>
        <p className="text-center text-gray-900 font-semibold mb-2">
          {email}
        </p>
        <p className="text-center text-sm text-gray-500 mb-8">
          for <strong>{eventName}</strong>
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
              Confirmation Code
            </label>
            <input
              type="text"
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-center text-2xl tracking-widest font-semibold"
              placeholder="000000"
              maxLength={6}
              autoFocus
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-2 text-center">
              Enter the 6-digit code from your email
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Confirming...' : 'Confirm Registration'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Code expires in 15 minutes
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Please check your spam folder if you don't see the email
          </p>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800 text-center">
            <strong>Important:</strong> You must confirm your registration with the code to complete your event registration.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EventConfirmationPage;
