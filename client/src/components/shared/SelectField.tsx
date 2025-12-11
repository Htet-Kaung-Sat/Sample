import ErrorTooltip from "@/components/shared/ErrorTooltip";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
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
  horizontal?: boolean;
  labelWidth?: string;
  labelSize?: string;
};

const SelectField = ({
  id,
  label,
  value,
  options,
  error,
  required = false,
  placeholder,
  autoSelectFirst = false,
  register,
  onChange,
  className = "",
  labelClassName = "",
  selectClassName = "",
  selectWidth = "",
  horizontal = true,
  labelWidth = "md:w-28",
  labelSize = "text-sm",
}: SelectFieldProps) => {
  const autoValue =
    autoSelectFirst && !value && options.length > 0
      ? options[0].value
      : value ?? "";

  const effectiveValue = register ? undefined : autoValue;

  const wrapperClass = horizontal
    ? "flex flex-col md:flex-row md:items-center gap-2"
    : "flex flex-col gap-1";

  const labelClass = cn(
    "flex items-center gap-1",
    horizontal ? labelWidth : "",
    labelSize,
    labelClassName
  );

  return (
    <div className={cn(wrapperClass, className)}>
      {label && (
        <Label htmlFor={id} className={labelClass}>
          <span>{label}</span>
          {required && (
            <span className="text-red-500 text-[20px] leading-none relative -top-1">
              *
            </span>
          )}
        </Label>
      )}

      <div className={horizontal ? "flex-1" : ""}>
        <ErrorTooltip error={error}>
          <div className="relative">
            <select
              id={id}
              {...(register ?? {})}
              {...(register ? {} : { value: effectiveValue })}
              onChange={(e) => {
                register?.onChange?.(e);
                onChange?.(e.target.value);
              }}
              className={cn(
                "w-full h-10 rounded-md border px-2 py-1 text-sm transition-shadow",
                error
                  ? "!border-red-400 !ring-red-400 !focus:ring-red-400"
                  : "!focus:ring-blue-500",
                selectWidth,
                selectClassName
              )}
            >
              {placeholder !== undefined && (
                <option value="">{placeholder}</option>
              )}

              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </ErrorTooltip>
      </div>
    </div>
  );
};

export default SelectField;
