
import { getLoginInfos } from "@/api/admin/logininfo";
import DataTable from "@/components/shared/DataTable";
import { useLoading } from "@/contexts/LoadingContext";
import { LoginInfo } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const OperationLog = () => {
  const [loginInfos, setLoginInfos] = useState<LoginInfo[]>([]);
  const { setIsLoading } = useLoading();

  useEffect(() => {
    fetchLoginInfos();
  }, []);

  const fetchLoginInfos = async () => {
    try {
      setIsLoading(true);
      const result = await getLoginInfos();
      setLoginInfos(result.data.logininfos);
    } catch (error) {
      console.error("Error fetching roles", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const columns: ColumnDef<LoginInfo>[] = [
    {
      accessorKey: "id",
      header: "标题",
    },
    {
      accessorKey: "user_id",
      header: "操作人帐号",
    },
    {
      accessorKey: "createdAt",
      header: "操作时间",
      cell: ({ row }) => {
        const rawDate = row.original.createdAt;
        const formattedDate = new Date(rawDate).toISOString().replace("T", " ").split(".")[0];
        return formattedDate;
      },
    },
  ];

  return (
    <div className="space-y-4">
      <DataTable columns={columns} data={loginInfos} title="操作日志"/>
    </div>
  );
};

export default OperationLog;
