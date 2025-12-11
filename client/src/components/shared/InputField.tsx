import ErrorTooltip from "@/components/shared/ErrorTooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { UseFormRegisterReturn } from "react-hook-form";

type InputFieldProps = {
  id: string;
  label?: string;
  type?: string;
  registerProps?: UseFormRegisterReturn;
  error?: string;
  required?: boolean;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  horizontal?: boolean;
  labelSize?: string;
  labelWidth?: string;
  inputWidth?: string;
  labelClassName?: string;
  inputClassName?: string;
  onChange?: (value: string | number) => void;
  min?: number;
  max?: number;
  step?: number;
};

const InputField = ({
  id,
  label = "",
  type = "text",
  registerProps,
  error,
  required = true,
  value,
  defaultValue = "",
  disabled = false,
  readOnly = false,
  placeholder = "",
  registerProps,
  error,
  required = false,
  horizontal = true,
  labelSize = "text-sm",
  labelWidth = "md:w-28",
  inputWidth = "",
  labelClassName = "",
  inputClassName = "",
  onChange,
  min,
  max,
  step,
}: InputFieldProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const currentType = isPassword && showPassword ? "text" : type;

  const wrapperClass = horizontal
    ? "flex flex-col md:flex-row md:items-center gap-2"
    : "flex flex-col gap-1";

  const labelClass = cn(
    "flex items-center gap-1",
    horizontal ? labelWidth : "",
    labelSize,
    labelClassName
  );

  const valueProps = value !== undefined ? { value } : { defaultValue };
  return (
    <div className={wrapperClass}>
      <Label htmlFor={id} className={labelClass}>
        <span>{label}</span>
        {required && (
          <span className="text-red-500 text-[20px] leading-none relative -top-1">
            *
          </span>
        )}
      </Label>

      <div className={horizontal ? "flex-1" : ""}>
        <ErrorTooltip error={error}>
          <div className="relative">
            <Input
              id={id}
              type={currentType}
              {...valueProps}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              onChange={onChange}
              {...registerProps}
              min={min}
              max={max}
              step={step}
              onChange={(e) => {
                registerProps?.onChange?.(e);
                if (type === "number") {
                  const val = e.target.value;
                  onChange?.(val === "" ? "" : Number(val));
                } else {
                  onChange?.(e.target.value);
                }
              }}
              className={cn(
                "w-full h-10 rounded-md border px-2 py-1 transition-shadow",
                error
                  ? "!border-red-400 !ring-red-400 !focus:ring-red-400"
                  : "!focus:ring-blue-500",
                inputWidth,
                inputClassName
              )}
            />
            {isPassword && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            )}
          </div>
        </ErrorTooltip>
      </div>
    </div>
  );
};

export default InputField;
