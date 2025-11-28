import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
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
  const labelClass = cn(
    "w-full",
    labelWidth,
    "flex items-center",
    labelSize
  );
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
        <Input
          id={id}
          type={type}
          defaultValue={defaultValue}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          {...registerProps}
          className={cn(
            "w-full rounded-md border px-2 py-1 transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500",
            error ? "border-red-500 shadow-red-100" : "shadow-sm"
          )}
        />
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>
    </div>
  );
};

export default InputField;
