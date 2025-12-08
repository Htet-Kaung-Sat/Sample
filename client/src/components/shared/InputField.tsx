import ErrorTooltip from "@/components/shared/ErrorTooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { UseFormRegisterReturn } from "react-hook-form";

type InputFieldProps = {
  id: string;
  label: string;
  type?: string;
  registerProps?: UseFormRegisterReturn;
  error?: string;
  required?: boolean;
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  horizontal?: boolean;
  labelSize?: string;
  labelWidth?: string;
};

const InputField = ({
  id,
  label,
  type = "text",
  defaultValue = "",
  disabled = false,
  readOnly = false,
  placeholder = "",
  registerProps,
  error,
  required = true,
  horizontal = false,
  labelSize = "text-sm",
  labelWidth = "md:w-30",
}: InputFieldProps) => {
  const wrapperClass = horizontal
    ? "flex flex-col md:flex-row md:items-center gap-2"
    : "flex flex-col gap-1";
  const labelClass = cn("w-full", labelWidth, "flex items-center", labelSize);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const currentType = isPassword && showPassword ? "text" : type;
  return (
    <div className={wrapperClass}>
      <Label htmlFor={id} className={labelClass}>
        <span className="block md:inline">{label}</span>
        {required && (
          <span className="bg-red-500 text-white px-2 py-0.5 rounded text-xs">
            Required
          </span>
        )}
      </Label>
      <div className="flex-1">
        <ErrorTooltip error={error}>
          <div className="relative">
            <Input
              id={id}
              type={currentType}
              defaultValue={defaultValue}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              {...registerProps}
              className={cn(
                "w-full rounded-md border px-2 py-1 transition-shadow",
                error
                  ? "!border-red-400 !ring-red-400 !focus:ring-red-400 !focus-visible:ring-red-200"
                  : "!focus:ring-blue-500 !focus-visible:ring-blue-200"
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
