/**
 * TextareaInput Component
 * -----------------------
 * Multi-line text input for the PropertyPanel.
 */

import React from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface TextareaInputProps {
  name: string;
  label: string;
  value: string;
  onChange: (name: string, value: string) => void;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  disabled?: boolean;
}

const TextareaInput: React.FC<TextareaInputProps> = ({
  name,
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  required,
  disabled,
}) => {
  return (
    <div className="space-y-2">
      <Label htmlFor={name} className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Textarea
        id={name}
        value={value || ''}
        onChange={(e) => onChange(name, e.target.value)}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        className="w-full resize-none"
      />
    </div>
  );
};

export default TextareaInput;
