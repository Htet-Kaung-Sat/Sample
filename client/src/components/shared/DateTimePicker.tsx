import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { ChevronDownIcon } from "lucide-react";
import * as React from "react";
import { Input } from "../ui/input";

interface DateTimePickerProps {
  label?: string;
  dateLabel?: string;
  timeLabel?: string;
  className?: string;
  value?: Date;
  onChange?: (date: Date | undefined) => void;
}

export function DatePicker() {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(undefined);

  return (
    <div className="flex flex-col gap-3">
      <Label htmlFor="date" className="px-1">
        Date of birth
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            id="date"
            className="w-48 justify-between font-normal"
          >
            {date ? date.toLocaleDateString() : "Select date"}
            <ChevronDownIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            locale={zhCN}
            captionLayout="dropdown"
            onSelect={(date) => {
              setDate(date);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function DateTimePicker({
  label,
  dateLabel = "",
  timeLabel = "",
  className = "",
  value,
  onChange,
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const date = value; // controlled from parent

  return (
    <div className={`flex flex-col ${className}`}>
      {label && <Label className="px-1 text-sm font-semibold">{label}</Label>}

      <div className="flex gap-1">
        <div className="flex flex-col gap-3">
          {dateLabel && (
            <Label htmlFor="date-picker" className="px-1">
              {dateLabel}
            </Label>
          )}

          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                id="date-picker"
                className="w-40 justify-between font-normal"
              >
                {date
                  ? format(date, "yyyy年MM月dd日", { locale: zhCN })
                  : "选择日期"}
                <ChevronDownIcon className="w-4 h-4" />
              </Button>
            </PopoverTrigger>

            <PopoverContent
              className="w-auto overflow-hidden p-0"
              align="start"
            >
              <Calendar
                mode="single"
                selected={date}
                locale={zhCN}
                captionLayout="dropdown"
                onSelect={(d) => {
                  if (onChange) onChange(d);
                  setOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex flex-col gap-1">
          {timeLabel && (
            <Label htmlFor="time-picker" className="px-1">
              {timeLabel}
            </Label>
          )}

          <Input
            type="time"
            id="time-picker"
            step="1"
            value={date ? format(date, "HH:mm:ss") : "00:00:00"}
            onChange={(e) => {
              if (!date) return;
              const [hours, minutes, seconds] = e.target.value
                .split(":")
                .map(Number);
              const newDate = new Date(date);
              newDate.setHours(hours, minutes, seconds);
              if (onChange) onChange(newDate);
            }}
            className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
          />
        </div>
      </div>
    </div>
  );
}
