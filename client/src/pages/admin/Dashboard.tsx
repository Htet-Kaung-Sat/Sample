import { getRoles } from "@/api/admin/role";
import DataTable from "@/components/shared/DataTable";
import { useLoading } from "@/contexts/LoadingContext";
import { Role } from "@/types/Role";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const Dashboard = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const { setIsLoading } = useLoading();
  const { t } = useTranslation();
  const didFetch = useRef(false);

  useEffect(() => {
    if (!didFetch.current) {
      fetchRoles();
      didFetch.current = true;
    }
  }, []);

  const fetchRoles = async () => {
    try {
      setIsLoading(true);
      const result = await getRoles();
      setRoles(result.data.roles);
    } catch (error) {
      console.error("Error fetching roles", error);
    } finally {
      setIsLoading(false);
    }
  };

  const columns: ColumnDef<Role>[] = [
    {
      accessorKey: "id",
      header: t("d_title"),
      size: 300,
    },
    {
      accessorKey: "name",
      header: t("d_content"),
      size: 300,
    },
    {
      accessorKey: "createdAt",
      header: t("d_time"),
      size: 300,
      cell: ({ row }) => {
        const rawDate = row.original.createdAt;
        const formattedDate = new Date(rawDate)
          .toISOString()
          .replace("T", " ")
          .split(".")[0];
        return formattedDate;
      },
    },
  ];

  return (
    <div className="space-y-4">
      <DataTable columns={columns} data={roles} title={t("d_main_title")} />
    </div>
  );
};

export default Dashboard;
