'use client';

import React, { useState } from 'react';
import { Button } from '../ui/Button';

type Step = {
  title: string;
  component: React.ReactNode;
  isValid: boolean;
};

type SaleWizardProps = {
  steps: Step[];
  onComplete: () => void;
  loading?: boolean;
};

export const SaleWizard: React.FC<SaleWizardProps> = ({ steps, onComplete, loading }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">{steps[currentStep].title}</h2>
          <span className="text-sm text-gray-500">
            Step {currentStep + 1} of {steps.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 h-2 rounded-full mt-4">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
      <div className="py-4">
        {steps[currentStep].component}
      </div>
      <div className="flex justify-between mt-6 pt-4 border-t border-gray-100">
        <Button
          variant="secondary"
          onClick={handlePrev}
          disabled={currentStep === 0 || loading}
        >
          Previous
        </Button>
        {isLastStep ? (
          <Button
            variant="primary"
            onClick={onComplete}
            disabled={!steps[currentStep].isValid || loading}
            loading={loading}
          >
            Submit
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={handleNext}
            disabled={!steps[currentStep].isValid || loading}
          >
            Next
          </Button>
        )}
      </div>
    </div>
  );
};
