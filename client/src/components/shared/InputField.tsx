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
}: InputFieldProps) => {
  return (
    <div
      className={horizontal ? "flex items-center gap-2" : "flex flex-col gap-1"}
    >
      <Label
        htmlFor={id}
        className={cn("flex items-center gap-2 w-16", labelSize)}
      >
        {label}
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
          className={error ? "border-red-500" : ""}
        />
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>
    </div>
  );
};

export default InputField;
