import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import { DateTimePicker } from "@/components/shared/DatePicker";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { PlayerLoginLogs } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";

const PlayerLoginLog = () => {
  const columns: ColumnDef<PlayerLoginLogs>[] = [
    {
      accessorKey: "serial_number",
      header: "编号",
    },
    {
      accessorKey: "account_no",
      header: "帐号",
    },
    {
      accessorKey: "state",
      header: "状态",
    },
    {
      accessorKey: "dateTime",
      header: "时间",
    },
    {
      accessorKey: "device",
      header: "使用设备",
    },
    {
      accessorKey: "browser",
      header: "浏览器",
    },
    {
      accessorKey: "ip_location",
      header: "IP位置",
    },
  ];

  const logsData = useMemo<PlayerLoginLogs[]>(
    () => [
      {
        serial_number: "1",
        account_no: "user001",
        state: "成功登录",
        dateTime: "2025-01-10 14:32:10",
        device: "Windows 10",
        browser: "Chrome",
        ip_location: "Singapore",
      },
      {
        serial_number: "2",
        account_no: "user002",
        state: "失败",
        dateTime: "2025-01-10 15:18:44",
        device: "iPhone 14",
        browser: "Safari",
        ip_location: "Myanmar",
      },
      {
        serial_number: "3",
        account_no: "user003",
        state: "成功登录",
        dateTime: "2025-01-11 09:22:11",
        device: "MacOS",
        browser: "Chrome",
        ip_location: "Taiwan",
      },
      {
        serial_number: "3",
        account_no: "user003",
        state: "成功登录",
        dateTime: "2025-01-11 09:22:11",
        device: "MacOS",
        browser: "Chrome",
        ip_location: "Taiwan",
      },
      {
        serial_number: "3",
        account_no: "user003",
        state: "成功登录",
        dateTime: "2025-01-11 09:22:11",
        device: "MacOS",
        browser: "Chrome",
        ip_location: "Taiwan",
      },
      {
        serial_number: "3",
        account_no: "user003",
        state: "成功登录",
        dateTime: "2025-01-11 09:22:11",
        device: "MacOS",
        browser: "Chrome",
        ip_location: "Taiwan",
      },
      {
        serial_number: "3",
        account_no: "user003",
        state: "成功登录",
        dateTime: "2025-01-11 09:22:11",
        device: "MacOS",
        browser: "Chrome",
        ip_location: "Taiwan",
      },
    ],
    []
  );
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;
  const totalItems = logsData.length;
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const paginatedData = logsData.slice(start, end);
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Player Login Log</h2>
      <Card className="max-w-6xl w-full p-4">
        <CardContent>
          <fieldset>
            <form className="space-y-3">
              <div className="flex gap-4 items-center">
                <div className="w-full">
                  <InputField id="name" label="帐号" type="text" />
                </div>
                <div className="w-full">
                  <InputField id="parent\_name" label="IP位置" type="text" />
                </div>
                <div className="w-full">
                  <DateTimePicker label="从" />
                </div>
                <div>
                  <Icons.circleArrowRight className="mt-5" />
                </div>
                <div className="w-full">
                  <DateTimePicker label="到" />
                </div>
              </div>
              <div>
                <Button variant="info" type="submit">
                  <Icons.save />
                  Search
                </Button>
              </div>
            </form>
          </fieldset>
        </CardContent>
      </Card>
      <DataTable columns={columns} data={paginatedData} title="玩家登录日誌" />
      <BasePagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default PlayerLoginLog;
