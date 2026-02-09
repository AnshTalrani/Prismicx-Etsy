/**
 * VariableInput Component
 * -----------------------
 * Text input with dynamic variable suggestions dropdown.
 * Shows available variables from upstream nodes in the flow.
 */

import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useFlowStore, useSelectedNode } from '@/hooks/useFlowStore';
import { getVariableSuggestions, groupSuggestionsByCategory, VariableSuggestion } from '@/utils/variableSuggestions';
import { ChevronDown, Variable, Zap } from 'lucide-react';

interface VariableInputProps {
  name: string;
  label: string;
  value: string;
  onChange: (name: string, value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
}

const VariableInput: React.FC<VariableInputProps> = ({
  name,
  label,
  value,
  onChange,
  placeholder,
  required,
  disabled,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<VariableSuggestion[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedNode = useSelectedNode();
  const nodes = useFlowStore((state) => state.nodes);
  const edges = useFlowStore((state) => state.edges);

  // Get suggestions when dropdown opens
  useEffect(() => {
    if (showDropdown && selectedNode) {
      const suggestions = getVariableSuggestions(selectedNode.id, nodes, edges);
      setFilteredSuggestions(suggestions);
    }
  }, [showDropdown, selectedNode, nodes, edges]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter suggestions based on input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(name, newValue);

    // Check if user is typing a variable reference
    if (newValue.includes('{{') && selectedNode) {
      const suggestions = getVariableSuggestions(selectedNode.id, nodes, edges);
      const searchTerm = newValue.toLowerCase();
      const filtered = suggestions.filter(
        (s) =>
          s.value.toLowerCase().includes(searchTerm) ||
          s.label.toLowerCase().includes(searchTerm)
      );
      setFilteredSuggestions(filtered);
      setShowDropdown(true);
    }
  };

  // Insert selected variable
  const handleSelectVariable = (suggestion: VariableSuggestion) => {
    // If the current value contains {{, replace from {{ onwards
    const currentValue = value || '';
    const lastBraceIndex = currentValue.lastIndexOf('{{');
    
    if (lastBraceIndex !== -1) {
      const newValue = currentValue.slice(0, lastBraceIndex) + suggestion.value;
      onChange(name, newValue);
    } else {
      // Append to current value
      onChange(name, currentValue + suggestion.value);
    }
    
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  const groupedSuggestions = groupSuggestionsByCategory(filteredSuggestions);

  return (
    <div className="space-y-2 relative">
      <Label htmlFor={name} className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        {label}
        {required && <span className="text-destructive">*</span>}
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-secondary text-muted-foreground">
          <Variable className="h-2.5 w-2.5 mr-1" />
          Variables
        </Badge>
      </Label>
      
      <div className="relative">
        <Input
          ref={inputRef}
          id={name}
          type="text"
          value={value || ''}
          onChange={handleInputChange}
          onFocus={() => {
            if (selectedNode) {
              const suggestions = getVariableSuggestions(selectedNode.id, nodes, edges);
              setFilteredSuggestions(suggestions);
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full pr-8 font-mono text-xs bg-secondary border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary/20"
        />
        <button
          type="button"
          onClick={() => setShowDropdown(!showDropdown)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronDown className={`h-4 w-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Dropdown */}
      {showDropdown && filteredSuggestions.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-xl max-h-64 overflow-y-auto"
        >
          {Object.entries(groupedSuggestions).map(([category, suggestions]) => (
            <div key={category}>
              <div className="px-3 py-1.5 bg-card/50 text-xs font-semibold text-muted-foreground flex items-center gap-2 sticky top-0">
                <Zap className="h-3 w-3" />
                {category}
              </div>
              {suggestions.map((suggestion, idx) => (
                <button
                  key={`${suggestion.value}-${idx}`}
                  type="button"
                  onClick={() => handleSelectVariable(suggestion)}
                  className="w-full px-3 py-2 text-left hover:bg-accent/10 transition-colors flex flex-col gap-0.5"
                >
                  <span className="font-mono text-xs text-primary">{suggestion.value}</span>
                  <span className="text-[10px] text-muted-foreground/60">{suggestion.description}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* No suggestions available */}
      {showDropdown && filteredSuggestions.length === 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-xl p-4 text-center"
        >
          <p className="text-sm text-muted-foreground">No upstream nodes found</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Connect nodes above this one to use their outputs</p>
        </div>
      )}
    </div>
  );
};

export default VariableInput;
