import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface SelectFieldOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectFieldOption[];
  /** Shown by Radix when `value` matches no option (e.g. "All"). */
  placeholder?: string;
  'aria-label'?: string;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Styled closed-set dropdown used for categories, units, cities and sort order. */
const SelectField: React.FC<SelectFieldProps> = ({
  id,
  value,
  onChange,
  options,
  placeholder = 'Select',
  'aria-label': ariaLabel,
  invalid = false,
  disabled = false,
  className = '',
}) => (
  <Select value={value} onValueChange={onChange} disabled={disabled}>
    <SelectTrigger
      id={id}
      aria-label={ariaLabel}
      aria-invalid={invalid}
      className={`${invalid ? 'border-red-400' : ''} ${className}`}
    >
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent>
      {options.map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default SelectField;
