'use client';

import React, { useId, useRef, useState, useEffect } from 'react';
import { useScannerInput } from '../../hooks/useScannerInput';
import { Button } from '../ui/Button';

type ScannerInputProps = {
  label?: string;
  value: string;
  onChange: (val: string) => void;
  onScanComplete: (val: string, isManual: boolean) => void;
  validator?: (val: string) => boolean;
  validationMessage?: string;
  placeholder?: string;
  autoFocus?: boolean;
  error?: string;
  required?: boolean;
};

export const ScannerInput: React.FC<ScannerInputProps> = ({
  label,
  value,
  onChange,
  onScanComplete,
  validator,
  validationMessage,
  placeholder,
  autoFocus,
  error: externalError,
  required = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const scannerRef = useRef<import('html5-qrcode').Html5Qrcode | null>(null);
  const scannerRegionId = `barcode-scanner-${useId().replace(/:/g, '')}`;
  const { isScanning } = useScannerInput();
  const [localError, setLocalError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);

  const stopCameraScanner = async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    setCameraActive(false);
    if (scanner?.isScanning) {
      await scanner.stop();
      scanner.clear();
    }
  };

  const startCameraScanner = async () => {
    setCameraError(null);
    setCameraStarting(true);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const cameras = await Html5Qrcode.getCameras();
      if (cameras.length === 0) {
        setCameraError('No camera detected. Type the code or use a handheld scanner.');
        return;
      }

      const scanner = new Html5Qrcode(scannerRegionId, { verbose: false });
      scannerRef.current = scanner;
      await scanner.start(
        cameras.find((camera) => /back|rear|environment/i.test(camera.label))?.id || cameras[0].id,
        { fps: 10, qrbox: { width: 280, height: 120 } },
        (decodedValue) => {
          if (validator && !validator(decodedValue)) {
            setLocalError(validationMessage || 'The scanned code has an invalid format.');
            return;
          }
          onChange(decodedValue);
          onScanComplete(decodedValue, false);
          setLocalError(null);
          setIsValid(true);
          void stopCameraScanner();
        },
        () => undefined,
      );
      setCameraActive(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      setCameraError(message.includes('Permission')
        ? 'Camera permission was denied. Type the code or use a handheld scanner.'
        : 'Camera scanner could not start. Type the code or use a handheld scanner.');
      await stopCameraScanner().catch(() => undefined);
    } finally {
      setCameraStarting(false);
    }
  };

  useEffect(() => () => {
    const scanner = scannerRef.current;
    if (scanner?.isScanning) {
      void scanner.stop().then(() => scanner.clear()).catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!value) return;
      
      const isManual = !isScanning;
      if (validator) {
        const valid = validator(value);
        setIsValid(valid);
        if (!valid) {
          setLocalError(validationMessage || 'Invalid format');
          return;
        }
      }
      setLocalError(null);
      setIsValid(true);
      onScanComplete(value, isManual);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
    setLocalError(null);
    setIsValid(false);
  };

  const error = externalError || localError;

  return (
    <div className="w-full mb-4">
      {label && (
        <div className="mb-1 flex items-center justify-between gap-3">
          <label className="block text-sm font-medium text-gray-700">
            {label}
            {required && <span className="ml-1 text-red-500">*</span>}
          </label>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => inputRef.current?.focus()}>
              Focus
            </Button>
            {cameraActive ? (
              <Button type="button" variant="danger" size="sm" onClick={() => void stopCameraScanner()}>
                Stop
              </Button>
            ) : (
              <Button type="button" variant="secondary" size="sm" loading={cameraStarting} disabled={cameraStarting} onClick={() => void startCameraScanner()}>
                Scan
              </Button>
            )}
          </div>
        </div>
      )}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          required={required}
          className={`input-field font-mono text-lg tracking-wider ${
            error ? 'border-red-500 focus:ring-red-500' : isValid ? 'border-green-500 focus:ring-green-500' : ''
          }`}
        />
        {isValid && (
          <span className="absolute right-3 top-3 text-green-500 font-bold">✓</span>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      {cameraError && <p className="mt-1 text-sm text-amber-700">{cameraError}</p>}
      {(cameraStarting || cameraActive) && <div id={scannerRegionId} className="mt-2 overflow-hidden rounded border border-gray-200" />}
      <p className="mt-1 text-xs text-gray-400">Scan barcode or type and press Enter</p>
    </div>
  );
};
