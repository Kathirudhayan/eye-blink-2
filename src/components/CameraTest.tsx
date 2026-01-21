import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Camera, AlertTriangle, CheckCircle, XCircle } from "lucide-react";

export const CameraTest = () => {
  const [cameraStatus, setCameraStatus] = useState<'unknown' | 'granted' | 'denied' | 'error' | 'prompt'>('unknown');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [isTesting, setIsTesting] = useState(false);

  const checkCameraPermissions = async () => {
    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraStatus('error');
        setErrorMessage('Camera API not supported in this browser');
        return;
      }

      // Check current permission status
      if (navigator.permissions) {
        const permissionStatus = await navigator.permissions.query({ name: 'camera' as PermissionName });
        setCameraStatus(permissionStatus.state);

        permissionStatus.addEventListener('change', () => {
          setCameraStatus(permissionStatus.state);
        });
      }
    } catch (error) {
      console.error('Permission check failed:', error);
      setCameraStatus('error');
      setErrorMessage('Failed to check camera permissions');
    }
  };

  const testCameraAccess = async () => {
    setIsTesting(true);
    setErrorMessage('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });

      // Stop the stream immediately after testing
      stream.getTracks().forEach(track => track.stop());

      setCameraStatus('granted');
      console.log('Camera access successful');
    } catch (error: unknown) {
      console.error('Camera access failed:', error);
      setCameraStatus('denied');

      // Provide user-friendly error messages
      if (error instanceof Error) {
        switch (error.name) {
          case 'NotAllowedError':
            setErrorMessage('Camera access denied. Please allow camera permissions and refresh the page.');
            break;
          case 'NotFoundError':
            setErrorMessage('No camera found. Please connect a camera and try again.');
            break;
          case 'NotReadableError':
            setErrorMessage('Camera is already in use by another application.');
            break;
          case 'OverconstrainedError':
            setErrorMessage('Camera does not support the required settings.');
            break;
          case 'SecurityError':
            setErrorMessage('Camera access blocked due to security restrictions.');
            break;
          default:
            setErrorMessage(`Camera error: ${error.message}`);
        }
      } else {
        setErrorMessage('An unknown camera error occurred.');
      }
    } finally {
      setIsTesting(false);
    }
  };

  const enumerateDevices = async () => {
    try {
      const deviceList = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = deviceList.filter(device => device.kind === 'videoinput');
      setDevices(videoDevices);
    } catch (error) {
      console.error('Failed to enumerate devices:', error);
    }
  };

  useEffect(() => {
    checkCameraPermissions();
    enumerateDevices();
  }, []);

  const getStatusIcon = () => {
    switch (cameraStatus) {
      case 'granted':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'denied':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'error':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      default:
        return <Camera className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusText = () => {
    switch (cameraStatus) {
      case 'granted':
        return 'Camera access granted';
      case 'denied':
        return 'Camera access denied';
      case 'error':
        return 'Camera error';
      default:
        return 'Checking camera status...';
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="w-5 h-5" />
          Camera Diagnostic
        </CardTitle>
        <CardDescription>
          Test camera permissions and functionality
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Status */}
        <div className="flex items-center gap-3 p-3 rounded-lg border">
          {getStatusIcon()}
          <span className="text-sm">{getStatusText()}</span>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        {/* Available Cameras */}
        {devices.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Available Cameras:</h4>
            <div className="space-y-1">
              {devices.map((device, index) => (
                <div key={device.deviceId} className="text-xs text-muted-foreground">
                  Camera {index + 1}: {device.label || `Camera ${index + 1}`}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Test Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={testCameraAccess}
            disabled={isTesting}
            className="flex-1"
          >
            {isTesting ? 'Testing...' : 'Test Camera'}
          </Button>
          <Button
            onClick={checkCameraPermissions}
            variant="outline"
            className="flex-1"
          >
            Check Permissions
          </Button>
        </div>

        {/* Instructions */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p><strong>Troubleshooting:</strong></p>
          <p>• Make sure your browser supports camera access</p>
          <p>• Allow camera permissions when prompted</p>
          <p>• Close other applications using the camera</p>
          <p>• Try refreshing the page after granting permissions</p>
        </div>
      </CardContent>
    </Card>
  );
};