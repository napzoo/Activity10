import React from 'react';
import { CheckCircle, Mail } from 'lucide-react';

interface ConfirmationModalProps {
  email: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ email }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h2>
        <p className="text-gray-600 mb-4">
          A confirmation email with your ticket and QR code has been sent to <strong>{email}</strong>
        </p>
        <div className="flex items-center justify-center text-sm text-gray-500">
          <Mail className="w-4 h-4 mr-2" />
          <span>Check your inbox for event details</span>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;