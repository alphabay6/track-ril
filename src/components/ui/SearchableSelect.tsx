'use client';

import React, { useState, useRef, useEffect } from 'react';

type Option = { value: string; label: string };

type SearchableSelectProps = {
  label?: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  allowCustom?: boolean;
  error?: string;
};

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select...',
  allowCustom = false,
  error,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayValue = isOpen ? searchTerm : selectedOption ? selectedOption.label : value;

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        if (allowCustom && isOpen && searchTerm && !options.find(o => o.label.toLowerCase() === searchTerm.toLowerCase())) {
           onChange(searchTerm);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [wrapperRef, isOpen, allowCustom, searchTerm, options, onChange]);

  return (
    <div className="w-full mb-4 relative" ref={wrapperRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <input
        type="text"
        className={`input-field ${error ? 'border-red-500' : ''}`}
        placeholder={placeholder}
        value={displayValue}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setIsOpen(true);
          if (allowCustom) onChange(e.target.value);
        }}
        onFocus={() => {
          setIsOpen(true);
          setSearchTerm(selectedOption ? selectedOption.label : value);
        }}
      />
      {isOpen && (
        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto mt-1">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt) => (
              <li
                key={opt.value}
                className="px-4 py-2 hover:bg-blue-100 cursor-pointer"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                  setSearchTerm('');
                }}
              >
                {opt.label}
              </li>
            ))
          ) : allowCustom && searchTerm ? (
            <li
              className="px-4 py-2 hover:bg-blue-100 cursor-pointer text-blue-600"
              onClick={() => {
                onChange(searchTerm);
                setIsOpen(false);
              }}
            >
              Use &quot;{searchTerm}&quot;
            </li>
          ) : (
            <li className="px-4 py-2 text-gray-500">No options found</li>
          )}
        </ul>
      )}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};
