import React from 'react';

interface Step {
  id: number;
  label: string;
}

interface ProgressBarProps {
  steps: Step[];
  currentStep: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ steps, currentStep }) => {
  return (
    <div className="relative font-sans"> {/* Added font-sans class */}
      <div className="hidden sm:flex items-center justify-between">
        {steps.map((step) => {
          const isActive = step.id <= currentStep; // Step is active (completed or current)
          const isCurrent = step.id === currentStep; // Step is the current one

          return (
            <div key={step.id} className="relative flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center z-10 transition-all duration-200
                  ${isCurrent ? 'bg-primary text-white ring-4 ring-primary-light' : // Current step: Primary color, white text, light primary ring
                    isActive ? 'bg-primary text-white' : // Active (completed) step: Primary color, white text
                    'bg-secondary-dark text-gray-500' // Inactive step: Darker secondary background, gray text
                  }`}
              >
                {step.id}
              </div>
              <div className="text-xs mt-2 font-medium text-center">
                <span className={isCurrent ? 'text-primary' : // Current step label: Primary color
                                   isActive ? 'text-gray-900' : // Active label: Dark gray (or choose primary-dark)
                                   'text-gray-500'}> {/* Inactive label: Gray */}
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Progress line (Desktop) */}
      <div className="hidden sm:block absolute top-4 left-0 transform -translate-y-1/2 h-0.5 bg-secondary-dark w-full z-0"> {/* Background line: Darker secondary */}
        <div 
          className="h-full bg-primary transition-all duration-300" // Progress line: Primary color
          style={{ width: `${(currentStep - 1) / (steps.length - 1) * 100}%` }}
        />
      </div>
      
      {/* Mobile view */}
      <div className="sm:hidden flex justify-between items-center">
        <span className="text-sm font-medium text-primary"> {/* Mobile current step text: Primary */}
          Step {currentStep} of {steps.length}: {steps.find(s => s.id === currentStep)?.label}
        </span>
        <div className="text-sm text-gray-500"> {/* Mobile total steps text: Gray */}
          {currentStep}/{steps.length}
        </div>
      </div>
      <div className="sm:hidden mt-2 h-2 w-full bg-secondary-dark rounded-full overflow-hidden"> {/* Mobile progress bar background: Darker secondary */}
        <div 
          className="h-full bg-primary transition-all duration-300 rounded-full" // Mobile progress bar fill: Primary
          style={{ width: `${(currentStep / steps.length) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;