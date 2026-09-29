'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useScannerInput } from '../../hooks/useScannerInput';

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
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { isScanning } = useScannerInput();
  const [localError, setLocalError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState<boolean>(false);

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
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`input-field font-mono text-lg tracking-wider ${
            error ? 'border-red-500 focus:ring-red-500' : isValid ? 'border-green-500 focus:ring-green-500' : ''
          }`}
        />
        {isValid && (
          <span className="absolute right-3 top-3 text-green-500 font-bold">✓</span>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      <p className="mt-1 text-xs text-gray-400">Scan barcode or type and press Enter</p>
    </div>
  );
};
