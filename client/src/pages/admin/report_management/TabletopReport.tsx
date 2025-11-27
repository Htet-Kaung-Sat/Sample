import { getDeskSummary } from "@/api/admin/desk";
import DataTable from "@/components/shared/DataTable";
import { DateTimePicker } from "@/components/shared/DateTimePicker";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import { DeskSummary, FilterField, FilterValues } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const filterFields: FilterField[] = [
  { key: "yesterday", type: "date", name: "昨天" },
  { key: "today", type: "date", name: "今天" },
  { key: "lastweek", type: "date", name: "上周" },
  { key: "thisweek", type: "date", name: "本周" },
  { key: "lastmonth", type: "date", name: "上月" },
  { key: "thismonth", type: "date", name: "今天" },
];
const TabletopReport = () => {
  const { setIsLoading } = useLoading();
  const navigate = useNavigate();
  const [activePreset, setActivePreset] = useState<keyof FilterValues>("today");

  const [desks, setDesks] = useState<DeskSummary[]>([]);
  const [isValidRange, setIsValidRange] = useState(true);

  const [start, setStart] = useState(dayjs().startOf("day").hour(7));
  const [end, setEnd] = useState(
    dayjs().add(1, "day").hour(6).minute(0).second(0)
  );

  const fetchDesks = async (s: dayjs.Dayjs, e: dayjs.Dayjs) => {
    try {
      setIsLoading(true);
      const filters = {
        startDate: s.format("YYYY-MM-DD HH:mm:ss"),
        endDate: e.format("YYYY-MM-DD HH:mm:ss"),
      };

      const result = await getDeskSummary(filters);
      setDesks(result.data.deskSummaries);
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

  useEffect(() => {
    fetchDesks(start, end);
  }, []);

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
    fetchDesks(newStart, newEnd);
  };

  const totals = useMemo(() => {
    if (!desks.length) return null;
    const sum = (key: keyof DeskSummary) =>
      desks.reduce((acc, d) => acc + Number(d[key] || 0), 0);
    return {
      id: -1,
      desk_no: "",
      name: "合計",
      total_amount: sum("total_amount"),
      valid_total_amount: sum("valid_total_amount"),
      win_total_amount: sum("win_total_amount"),
      lose_total_amount: sum("lose_total_amount"),
      winOrLose: sum("win_total_amount") - sum("lose_total_amount"),
      wash_code_volume: sum("wash_code_volume"),
      water_bill: sum("water_bill"),
    } as DeskSummary;
  }, [desks]);

  const dataWithTotals = useMemo(
    () => (totals ? [...desks, totals] : desks),
    [desks, totals]
  );

  const columns: ColumnDef<DeskSummary>[] = [
    { accessorKey: "desk_no", header: "台号" },
    { accessorKey: "name", header: "台名" },
    { accessorKey: "total_amount", header: "下注" },
    { accessorKey: "valid_total_amount", header: "有效投注" },
    {
      header: "输赢",
      cell: ({ row }) => {
        const total =
          Number(row.original.win_total_amount || 0) -
          Number(row.original.lose_total_amount || 0);
        return (
          <span className={total >= 0 ? "text-green-600" : "text-red-600"}>
            {total}
          </span>
        );
      },
    },
    { accessorKey: "wash_code_volume", header: "洗码量" },
    { accessorKey: "water_bill", header: "水费" },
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
                setActivePreset(filter.key);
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

      <div className="mb-2">
        <Button
          variant="info"
          disabled={!isValidRange}
          onClick={() => {
            if (!validateRange(start, end))
              return toast.error("开始时间不能大于结束时间！");
            fetchDesks(start, end);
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

      <DataTable columns={columns} data={dataWithTotals} title="台面报表" />
    </div>
  );
};

export default TabletopReport;
