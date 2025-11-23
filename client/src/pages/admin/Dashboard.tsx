import { getRoles } from "@/api/admin/role";
import DataTable from "@/components/shared/DataTable";
import { useLoading } from "@/contexts/LoadingContext";
import { Role } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const Dashboard = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const { setIsLoading } = useLoading();

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      setIsLoading(true);
      const result = await getRoles();
      setRoles(result.data.roles);
    } catch (error) {
      console.error("Error fetching roles", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const columns: ColumnDef<Role>[] = [
    {
      accessorKey: "id",
      header: "标题",
      size: 300,
    },
    {
      accessorKey: "name",
      header: "内容",
      size: 300,
    },
    {
      accessorKey: "createdAt",
      header: "时间",
      size: 300,
      cell: ({ row }) => {
        const rawDate = row.original.createdAt;
        const formattedDate = new Date(rawDate).toISOString().replace("T", " ").split(".")[0];
        return formattedDate;
      },
    },
  ];

  return (
    <div className="space-y-4">
      <DataTable columns={columns} data={roles} title="代理消息"/>
    </div>
  );
};

export default Dashboard;
