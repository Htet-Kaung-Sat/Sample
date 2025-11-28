import { getBootSummary, getDesks } from "@/api/admin/desk";
import DataTable from "@/components/shared/DataTable";
import { DateTimePicker } from "@/components/shared/DateTimePicker";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import { BootSummary, Desk, FilterField, FilterValues } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const filterFields: FilterField[] = [
  { key: "yesterday", type: "date", name: "昨天" },
  { key: "today", type: "date", name: "今天" },
  { key: "lastweek", type: "date", name: "上周" },
  { key: "thisweek", type: "date", name: "本周" },
  { key: "lastmonth", type: "date", name: "上月" },
  { key: "thismonth", type: "date", name: "本月" },
];

const BootReport = () => {
  const { setIsLoading } = useLoading();
  const navigate = useNavigate();

  const [activePreset, setActivePreset] = useState<keyof FilterValues>("today");
  const [desks, setDesks] = useState<Desk[]>([]);
  const [selectedDesk, setSelectedDesk] = useState<string>("");
  const [isValidRange, setIsValidRange] = useState(true);
  const [boots, setBoots] = useState<BootSummary[]>([]);

  const [start, setStart] = useState(dayjs().startOf("day").hour(7));
  const [end, setEnd] = useState(
    dayjs().add(1, "day").hour(6).minute(0).second(0)
  );

  useEffect(() => {
    if (selectedDesk) {
      fetchDeskSummary(Number(selectedDesk), start, end);
    }
  }, [selectedDesk, start, end]);

  useEffect(() => {
    const fetchDeskList = async () => {
      try {
        const result = await getDesks();
        const desksData: Desk[] = result.data.desks || [];
        setDesks(desksData);
        if (desksData.length > 0) setSelectedDesk(String(desksData[0].id));
      } catch (err) {
        toast.error("Failed to fetch desks.");
        console.error(err);
      }
    };
    fetchDeskList();
  }, []);

  const fetchDeskSummary = async (
    deskId: number,
    s: dayjs.Dayjs,
    e: dayjs.Dayjs
  ) => {
    try {
      setIsLoading(true);
      const filters = {
        startDate: s.format("YYYY-MM-DD HH:mm:ss"),
        endDate: e.format("YYYY-MM-DD HH:mm:ss"),
      };
      console.log("Fetching with filters:", filters);
      console.log("Desk ID:", deskId);
      const result = await getBootSummary(deskId, filters);
      console.log(result.data.bootSummaries);
      setBoots(result.data.bootSummaries);
      console.log("Boot summaries:", boots);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const validateRange = (s: dayjs.Dayjs, e: dayjs.Dayjs) => {
    const valid = !s.isAfter(e);
    setIsValidRange(valid);
    return valid;
  };

  const setPreset = (type: string) => {
    const now = dayjs();
    let newStart = start;
    let newEnd = end;

    const setHours = (d: dayjs.Dayjs) => d.hour(7).minute(0).second(0);
    const endOfDay = (d: dayjs.Dayjs) => d.hour(6).minute(59).second(59);

    switch (type) {
      case "yesterday":
        newStart = setHours(now.subtract(1, "day"));
        newEnd = endOfDay(now);
        break;
      case "today":
        newStart = setHours(now);
        newEnd = endOfDay(now.add(1, "day"));
        break;
      case "lastweek":
        newStart = setHours(now.subtract(1, "week").startOf("week"));
        newEnd = endOfDay(now.subtract(1, "week").endOf("week"));
        break;
      case "thisweek":
        newStart = setHours(now.startOf("week"));
        newEnd = endOfDay(now.endOf("week"));
        break;
      case "lastmonth":
        newStart = setHours(now.subtract(1, "month").startOf("month"));
        newEnd = endOfDay(now.subtract(1, "month").endOf("month"));
        break;
      case "thismonth":
        newStart = setHours(now.startOf("month"));
        newEnd = endOfDay(now.endOf("month"));
        break;
    }

    setStart(newStart);
    setEnd(newEnd);
    if (selectedDesk) fetchDeskSummary(Number(selectedDesk), newStart, newEnd);
  };

  const columns: ColumnDef<BootSummary>[] = [
    { accessorKey: "total_sessions", header: "Total Session" },
    { accessorKey: "total_amount", header: "Betting" },
    { accessorKey: "valid_total_amount", header: "Valid Bets" },
    { accessorKey: "winOrLose", header: "Win / Lose" },
    { accessorKey: "wash_code_volume", header: "洗码量" },
    { accessorKey: "commission_fee", header: "Commission Fee" },
  ];

  return (
    <div className="space-y-4">
      <form className="space-y-3">
        <div className="flex gap-2 mb-2">
          {filterFields.map((filter) => (
            <Button
              key={filter.key}
              size="sm"
              className={
                activePreset === filter.key
                  ? "bg-emerald-400 text-white"
                  : "bg-black text-white"
              }
              onClick={(e) => {
                e.preventDefault();
                setActivePreset(filter.key as keyof FilterValues);
                setPreset(filter.key);
              }}
            >
              {filter.name}
            </Button>
          ))}
        </div>

        <div className="flex gap-2 items-center">
          <DateTimePicker
            value={start.toDate()}
            onChange={(date) => {
              if (!date) return;
              const newStart = dayjs(date);
              if (newStart.isAfter(end)) setEnd(newStart);
              validateRange(newStart, end);
              setStart(newStart);
            }}
            className={!isValidRange ? "border-red-500" : ""}
          />
          ~
          <DateTimePicker
            value={end.toDate()}
            onChange={(date) => {
              if (!date) return;
              const newEnd = dayjs(date);
              if (newEnd.isBefore(start)) setStart(newEnd);
              validateRange(start, newEnd);
              setEnd(newEnd);
            }}
            className={!isValidRange ? "border-red-500" : ""}
          />
        </div>
      </form>
      <SelectField
        id="desk_id"
        label="Desk Type"
        required={false}
        value={selectedDesk}
        className="max-w-xs"
        onChange={(value) => {
          setSelectedDesk(value);
          fetchDeskSummary(Number(value), start, end);
        }}
        options={desks.map((d) => ({ value: String(d.id), label: d.name }))}
      />

      <div className="mb-2">
        <Button
          variant="info"
          disabled={!isValidRange || !selectedDesk}
          onClick={() => {
            if (!validateRange(start, end)) {
              return toast.error("开始时间不能大于结束时间！");
            }
            if (selectedDesk)
              fetchDeskSummary(Number(selectedDesk), start, end);
          }}
        >
          查找
        </Button>
      </div>

      <div className="mb-4">
        <Button variant="info" onClick={() => navigate("create")}>
          导出 Excel
        </Button>
      </div>

      <DataTable columns={columns} data={boots} title="Boot Report" />
    </div>
  );
};

export default BootReport;
