import { Label } from "@/components/ui/label";
import { UseFormRegisterReturn } from "react-hook-form";

type Option = {
  value: string | number;
  label: string;
};

type SelectFieldProps = {
  id: string;
  label?: string;
  value?: string | number;
  options: Option[];
  error?: string;
  required?: boolean;
  placeholder?: string;
  autoSelectFirst?: boolean;
  register?: UseFormRegisterReturn;
  onChange?: (value: string) => void;
  className?: string;
  labelClassName?: string;
  selectClassName?: string;
  selectWidth?: string;
};

const SelectField = ({
  id,
  label,
  value,
  options,
  error,
  required = true,
  placeholder = undefined,
  autoSelectFirst = false,
  register,
  onChange,
  className = "",
  labelClassName = "",
  selectClassName = "",
  selectWidth = "px-3",
}: SelectFieldProps) => {
  const autoValue =
    autoSelectFirst && !value && options.length > 0
      ? options[0].value
      : value ?? "";
  const effectiveValue = register ? undefined : autoValue;

  return (
    <div className={`${className}`}>
      {label && (
        <Label htmlFor={id} className={`mb-1 block ${labelClassName}`}>
          {required && (
            <span className="bg-red-500 px-1 rounded text-white mr-1">
              Required
            </span>
          )}
          {label}:
        </Label>
      )}
      <select
        id={id}
        {...(register ?? {})}
        {...(register ? {} : { value: effectiveValue })}
        onChange={(e) => {
          register?.onChange?.(e);
          onChange?.(e.target.value);
        }}
        className={`border rounded ${selectWidth} py-1 mt-1 text-sm ${
          error ? "border-red-500" : ""
        } ${selectClassName}`}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
};

export default SelectField;
