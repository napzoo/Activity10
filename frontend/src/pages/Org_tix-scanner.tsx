import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import PageLayout from '../components/PageLayout';
import { organizerMenuItems } from '../config/menuConfig';
import { registrationService, type CheckInResponse } from '../services/registrationService';

interface TixScannerProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

const Org_TixScanner: React.FC<TixScannerProps> = ({ currentPage, onNavigate, onLogout }) => {
  const [error, setError] = useState<string>('');
  const [scanResult, setScanResult] = useState<CheckInResponse | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    // Prevent double mounting
    if (mountedRef.current) return;
    mountedRef.current = true;

    const onScanSuccess = async (decodedText: string) => {
      if (isProcessing) return; // Prevent duplicate scans
      
      setIsProcessing(true);
      setError('');
      
      try {
        const result = await registrationService.checkInAttendee(decodedText);
        setScanResult(result);
        
        // Clear result after 5 seconds
        setTimeout(() => {
          setScanResult(null);
        }, 5000);
      } catch (err: any) {
        console.error('Check-in error:', err);
        const errorMessage = err.response?.data?.message || err.message || 'Failed to check in attendee';
        setError(errorMessage);
        
        // Clear error after 5 seconds
        setTimeout(() => {
          setError('');
        }, 5000);
      } finally {
        setIsProcessing(false);
      }
    };

    const onScanError = (errorMessage: string) => {
      // Ignore scan errors (they happen frequently while scanning)
      // Only log actual camera/permission errors
      if (errorMessage.includes('NotAllowedError') || errorMessage.includes('NotFoundError')) {
        console.error('Camera error:', errorMessage);
        setError('Unable to access camera. Please ensure camera permissions are granted.');
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      const element = document.getElementById('qr-reader');
      if (element && !scannerRef.current) {
        console.log('Initializing QR scanner...');
        
        const html5QrcodeScanner = new Html5QrcodeScanner(
          'qr-reader',
          { 
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
            rememberLastUsedCamera: true,
          },
          false
        );

        try {
          html5QrcodeScanner.render(onScanSuccess, onScanError);
          scannerRef.current = html5QrcodeScanner;
          console.log('QR scanner initialized successfully');
          
          // Style the scanner UI after it renders with retry logic
          const styleScanner = (retryCount = 0) => {
            const maxRetries = 5;
            
            if (retryCount >= maxRetries) {
              console.log('Max retries reached for styling scanner');
              return;
            }
            
            // Wait longer for elements to be fully rendered
            setTimeout(() => {
              try {
                // Hide the icon/image
                const images = element.querySelectorAll('img');
                images.forEach(img => img.style.display = 'none');
                
                // Style all buttons
                const buttons = element.querySelectorAll('button');
                buttons.forEach((button, index) => {
                  button.style.backgroundColor = index === 0 ? '#10b981' : '#8b5cf6';
                  button.style.color = 'white';
                  button.style.fontWeight = '600';
                  button.style.padding = '0.75rem 2rem';
                  button.style.borderRadius = '0.5rem';
                  button.style.border = 'none';
                  button.style.cursor = 'pointer';
                  button.style.fontSize = '1rem';
                  button.style.margin = '0.5rem';
                  button.style.transition = 'all 0.2s';
                  
                  button.onmouseenter = () => {
                    button.style.backgroundColor = index === 0 ? '#059669' : '#7c3aed';
                    button.style.transform = 'translateY(-1px)';
                    button.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                  };
                  button.onmouseleave = () => {
                    button.style.backgroundColor = index === 0 ? '#10b981' : '#8b5cf6';
                    button.style.transform = 'translateY(0)';
                    button.style.boxShadow = 'none';
                  };
                });
                
                // Center the dashboard section
                const dashboard = element.querySelector('#qr-reader__dashboard_section');
                if (dashboard) {
                  (dashboard as HTMLElement).style.textAlign = 'center';
                  (dashboard as HTMLElement).style.padding = '1.5rem 0';
                }
                
                // Hide swap camera link if present
                const swapLink = element.querySelector('#qr-reader__dashboard_section_swaplink');
                if (swapLink) {
                  (swapLink as HTMLElement).style.display = 'none';
                }
                
                // Hide or suppress header messages that might cause errors
                const headerMessages = element.querySelectorAll('[id*="header"]');
                headerMessages.forEach(msg => {
                  const msgElement = msg as HTMLElement;
                  if (msgElement && msgElement.style) {
                    msgElement.style.display = 'none';
                  }
                });
                
                console.log('Scanner styling applied successfully');
              } catch (styleError) {
                console.warn('Error styling scanner (attempt ' + (retryCount + 1) + '):', styleError);
                // Retry if elements aren't ready yet
                if (retryCount < maxRetries - 1) {
                  styleScanner(retryCount + 1);
                }
              }
            }, 300 + (retryCount * 200)); // Increase delay with each retry
          };
          
          styleScanner(0);
        } catch (err) {
          console.error('Failed to initialize scanner:', err);
          setError('Failed to initialize scanner. Please refresh the page.');
        }
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        console.log('Cleaning up scanner...');
        try {
          scannerRef.current.clear();
          scannerRef.current = null;
        } catch (err) {
          console.error('Error cleaning up scanner:', err);
        }
      }
      mountedRef.current = false;
    };
  }, []);

  const handleBackToEvent = () => {
    onNavigate('organizer-dashboard-new');
  };

  return (
    <PageLayout
      currentPage={currentPage}
      onNavigate={onNavigate}
      onLogout={onLogout}
      menuItems={organizerMenuItems}
      title="Organizer Portal"
      subtitle="Ticket Scanner"
    >
      <div className="h-full bg-gray-50 p-6 overflow-y-auto">
        {/* Scanner Card */}
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Ticket Scanner
            </h1>
            <p className="text-gray-600">
              Point the camera at the attendee's QR code to check them in
            </p>
          </div>

          {/* Camera View */}
          <div id="qr-reader" className="w-full max-w-2xl mx-auto mb-6"></div>

          {/* Processing Indicator */}
          {isProcessing && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-3"></div>
                <p className="text-blue-800">Processing check-in...</p>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <svg
                  className="w-6 h-6 text-red-500 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p className="font-semibold text-red-800">Error</p>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Scan Result Display */}
          {scanResult && (
            <div className={`mt-6 p-4 border rounded-lg ${
              scanResult.alreadyCheckedIn 
                ? 'bg-yellow-50 border-yellow-200' 
                : 'bg-green-50 border-green-200'
            }`}>
              <div className="flex items-start">
                <svg
                  className={`w-6 h-6 mr-3 flex-shrink-0 ${
                    scanResult.alreadyCheckedIn ? 'text-yellow-500' : 'text-green-500'
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="flex-1">
                  <p className={`font-semibold ${
                    scanResult.alreadyCheckedIn ? 'text-yellow-800' : 'text-green-800'
                  }`}>
                    {scanResult.alreadyCheckedIn ? 'Already Checked In' : 'Check-in Successful!'}
                  </p>
                  <div className="mt-2 text-sm space-y-1">
                    <p className={scanResult.alreadyCheckedIn ? 'text-yellow-700' : 'text-green-700'}>
                      <strong>Name:</strong> {scanResult.attendee.name}
                    </p>
                    <p className={scanResult.alreadyCheckedIn ? 'text-yellow-700' : 'text-green-700'}>
                      <strong>Email:</strong> {scanResult.attendee.email}
                    </p>
                    <p className={scanResult.alreadyCheckedIn ? 'text-yellow-700' : 'text-green-700'}>
                      <strong>Event:</strong> {scanResult.attendee.event}
                    </p>
                    <p className={scanResult.alreadyCheckedIn ? 'text-yellow-700' : 'text-green-700'}>
                      <strong>Checked in at:</strong> {scanResult.attendee.checkedInAt}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">How to use:</h3>
            <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
              <li>Position the QR code within the blue frame</li>
              <li>Hold steady for automatic scanning</li>
              <li>Ensure good lighting for best results</li>
              <li>The system will automatically check in the attendee</li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Spacer */}
        <div className="h-8"></div>
      </div>
    </PageLayout>
  );
};

export default Org_TixScanner;
