import { getBetResultsByUserId } from "@/api/admin/betResult";
import DataTable from "@/components/shared/DataTable";
import { DatePicker } from "@/components/shared/DatePicker";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import type { DailyReport } from "@/types";
import { Tabs, TabsList, TabsTrigger } from "@radix-ui/react-tabs";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

const format = (d: Date) => d.toISOString().split("T")[0];
const today = () => format(new Date());
const yesterday = () => format(new Date(Date.now() - 86400000));
const startOfWeek = () =>
  format(new Date(Date.now() - (new Date().getDay() - 1) * 86400000));
const startOfLastWeek = () =>
  format(new Date(Date.now() - (new Date().getDay() + 6) * 86400000));
const endOfLastWeek = () =>
  format(new Date(Date.now() - new Date().getDay() * 86400000));
const startOfMonth = () =>
  format(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

const DailyReportPage = () => {
  const [dailyReports, setDailyReports] = useState<DailyReport[]>([]);
  const { isLoading, setIsLoading } = useLoading();
  type FormValues = {
    account: string;
    startDate: string;
    endDate: string;
  };
  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      startDate: "",
      endDate: "",
      account: "",
    },
  });
  const fetchBetResultsByUserId = async (payload: FormValues) => {
    try {
      setIsLoading(true);
      const result = await getBetResultsByUserId(payload);
      setDailyReports(result.data.dailyReports ?? []);
    } catch (error) {
      console.error("Error fetching daily report", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };
  const onSubmit = async (data: FormValues) => {
    try {
      await fetchBetResultsByUserId(data);
    } catch (err) {
      const error = err as AxiosError;
      console.error("Error", error);
      toast.error("Please review the errors.");
      setIsLoading(false);
    }
  };
  const columns: ColumnDef<DailyReport>[] = [
    { accessorKey: "date", header: "日期" },
    { accessorKey: "total_amount", header: "总投注额" },
    { accessorKey: "valid_amount", header: "有效投注额" },
    {
      accessorKey: "wash_code_amount",
      header: "洗码额",
    },
    {
      accessorKey: "win_lose",
      header: "输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
    {
      accessorKey: "wash_code_payment",
      header: "洗码款",
    },
    {
      accessorKey: "total_win_lose",
      header: "总输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
  ];
  return (
    <div>
      <Card className="max-w-4xl w-full p-4">
        <CardContent>
          <div className="max-w-sm flex justify-center mb-1">
            <Tabs defaultValue="none">
              <TabsList className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                <TabsTrigger
                  value="yesterday"
                  onClick={() => {
                    setValue("startDate", yesterday());
                    setValue("endDate", yesterday());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  昨天
                </TabsTrigger>

                <TabsTrigger
                  value="today"
                  onClick={() => {
                    setValue("startDate", today());
                    setValue("endDate", today());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  今天
                </TabsTrigger>

                <TabsTrigger
                  value="lastweek"
                  onClick={() => {
                    setValue("startDate", startOfLastWeek());
                    setValue("endDate", endOfLastWeek());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  上周
                </TabsTrigger>

                <TabsTrigger
                  value="thisweek"
                  onClick={() => {
                    setValue("startDate", startOfWeek());
                    setValue("endDate", today());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  本周
                </TabsTrigger>

                <TabsTrigger
                  value="thismonth"
                  onClick={() => {
                    setValue("startDate", startOfMonth());
                    setValue("endDate", today());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  本月
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <fieldset disabled={isLoading}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="flex gap-4 items-center">
                <div className="w-full">
                  <DatePicker
                    label="从"
                    value={watch("startDate")}
                    onChange={(v) => setValue("startDate", v)}
                  />
                </div>
                <div>
                  <Icons.circleArrowRight className="mt-5" />
                </div>
                <div className="w-full">
                  <DatePicker
                    label="到"
                    value={watch("endDate")}
                    onChange={(v) => setValue("endDate", v)}
                  />
                </div>
                <div className="w-full">
                  <InputField
                    id="account"
                    label="帐号"
                    type="text"
                    registerProps={register("account", {
                      required: "Account is required",
                    })}
                    error={errors.account?.message}
                  />
                </div>
              </div>
              <Button variant="info" type="submit">
                <Icons.save />
                Search
              </Button>
            </form>
          </fieldset>
        </CardContent>
      </Card>
      <div className="mt-3">
        <DataTable columns={columns} data={dailyReports} />
      </div>
    </div>
  );
};

export default DailyReportPage;
