/**
 * SelectInput Component
 * ---------------------
 * Dropdown select input for the PropertyPanel.
 */

import React from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectInputProps {
  name: string;
  label: string;
  value: string;
  onChange: (name: string, value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
}

const SelectInput: React.FC<SelectInputProps> = ({
  name,
  label,
  value,
  onChange,
  options,
  placeholder = 'Select...',
  required,
  disabled,
}) => {
  return (
    <div className="space-y-2">
      <Label htmlFor={name} className="text-sm font-medium text-slate-300">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </Label>
      <Select
        value={value || ''}
        onValueChange={(val) => onChange(name, val)}
        disabled={disabled}
      >
        <SelectTrigger className="w-full bg-slate-800 border-slate-700 text-slate-100 focus:border-violet-500 focus:ring-violet-500/20">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="bg-slate-800 border-slate-700">
          {options.map((option) => (
            <SelectItem 
              key={option.value} 
              value={option.value}
              className="text-slate-100 focus:bg-slate-700 focus:text-slate-100"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default SelectInput;
