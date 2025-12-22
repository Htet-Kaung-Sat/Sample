import { createOperationLog } from "@/api/admin/operationLog";
import { getMemberAndUpperAgent, updateUserBalance } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import ErrorTooltip from "@/components/shared/ErrorTooltip";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { getPublicIp } from "@/utils/publicIp";
import { TopUpSchema } from "@/validation";
import { yupResolver } from "@hookform/resolvers/yup";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { InferType } from "yup";

const TopUp = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const { isLoading, setIsLoading } = useLoading();
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("id");
  const didFetch = useRef(false);
  const [agentMembers, setAgentMembers] = useState<User[]>([]);
  const navigate = useNavigate();
  type FormValues = InferType<typeof TopUpSchema>;
  const [formDataCache, setFormDataCache] = useState<FormValues | null>(null);

  const {
    register,
    watch,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(TopUpSchema),
    defaultValues: {
      amount: 0,
      status: "",
      remark: "",
    },
  });
  const amount = watch("amount");

  const fetchMemberAndUpperAgent = async () => {
    try {
      setIsLoading(true);
      if (loginUser) {
        const payload = {
          member_id: Number(userId),
          agent_id: Number(loginUser?.id),
        };
        const result = await getMemberAndUpperAgent(payload);
        setAgentMembers(result.data.users ?? []);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!didFetch.current) {
      fetchMemberAndUpperAgent();
      didFetch.current = true;
    }
  }, []);

  const onSubmitValidate = (data: FormValues) => {
    setConfirmDialogOpen(true);
    setFormDataCache(data);
  };

  const onSubmit = async () => {
    setIsLoading(true);
    setConfirmDialogOpen(false);
    if (!formDataCache) {
      toast.error("Information removed");
      return;
    }
    try {
      const payload = {
        amount: formDataCache.amount,
        status: formDataCache.status?.trim(),
      };
      const result = await updateUserBalance(
        Number(loginUser?.id),
        Number(userId),
        payload
      );
      if (result && result.success) {
        const users = result.data.users;
        const operator_user_id = Number(users[0].id);
        const operated_user_id = Number(users[1].id);
        const action =
          formDataCache.status === "1" ? "points_boost" : "deposit";
        const operation_time = new Date().toISOString();
        const ip_location = await getPublicIp();
        const payload = {
          operator_user_id,
          operated_user_id,
          action,
          operation_time,
          ip_location,
          amount: formDataCache.amount,
          remark: formDataCache.remark?.trim() || "",
        };
        await createOperationLog(payload);
      }
      setIsLoading(false);
      setSuccessDialogOpen(true);
    } catch (err) {
      const error = err as AxiosError<{ errors: Record<string, string[]> }>;
      console.error("Error In Changing Balance", error);
      toast.error("Please review the problems below.");
      setIsLoading(false);
      setErrorDialogOpen(true);
    }
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "account",
      header: "帐号",
    },
    {
      accessorKey: "balance",
      header: "金额",
    },
  ];

  return (
    <div className="relative min-h-[400px]">
      <div className="overflow-x-auto max-h-[500px]">
        <DataTable columns={columns} data={agentMembers} />
      </div>
      {!errorDialogOpen && !successDialogOpen ? (
        <fieldset disabled={isLoading}>
          <form onSubmit={handleSubmit(onSubmitValidate)}>
            <div className="overflow-x-auto max-h-[500px] mt-10 rounded-md border">
              <Table>
                <TableHeader className="bg-black">
                  <TableRow>
                    <TableHead className="!text-center !text-white">
                      金额
                    </TableHead>
                    <TableHead className="!text-center !text-white">
                      实给金额
                    </TableHead>
                    <TableHead className="!text-center !text-white">
                      来源
                    </TableHead>
                    <TableHead className="!text-center !text-white">
                      备注
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="!text-center w-100">
                      <InputField
                        id="amount"
                        label=""
                        type="number"
                        required={false}
                        registerProps={register("amount")}
                        placeholder="0"
                        error={errors.amount?.message}
                      />
                    </TableCell>
                    <TableCell className="!text-center">
                      <span className="text-lg">{amount ? amount : "0"}</span>
                    </TableCell>
                    <TableCell className="!text-center w-100">
                      <div className="flex flex-col items-center">
                        <Controller
                          name="status"
                          control={control}
                          render={({ field, fieldState }) => (
                            <>
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                <ErrorTooltip error={fieldState.error?.message}>
                                  <SelectTrigger
                                    className={
                                      fieldState.error
                                        ? "!border-red-400 !ring-red-400 !focus:ring-red-400 !focus-visible:ring-red-200"
                                        : "!focus:ring-blue-500 !focus-visible:ring-blue-200"
                                    }
                                  >
                                    <SelectValue placeholder="请选择" />
                                  </SelectTrigger>
                                </ErrorTooltip>
                                <SelectContent>
                                  <SelectItem value="1">上分</SelectItem>
                                  <SelectItem value="2">下分</SelectItem>
                                </SelectContent>
                              </Select>
                            </>
                          )}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="!text-center">
                      <InputField
                        id="remark"
                        label=""
                        type="text"
                        required={false}
                        registerProps={register("remark")}
                        error={errors.remark?.message}
                      />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
            <div className="mt-4 flex justify-start gap-3">
              <Button
                variant="secondary"
                onClick={() => navigate("/admin/user_management/member")}
              >
                <Icons.undo2 />
                Cancel
              </Button>
              <Button variant="info" type="submit" disabled={isLoading}>
                <Icons.save />
                Save
              </Button>
            </div>
          </form>
        </fieldset>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen || successDialogOpen
              ? "bg-gray-200"
              : "bg-[#483e39]"
          }`}
        >
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => setErrorDialogOpen(false)}
            onConfirm={() => {
              console.log("Confirmed unlock action");
              setErrorDialogOpen(false);
              navigate(`/admin/member/topup?id=${userId}`);
            }}
            status="fail"
            title="错误消息"
            message="登录成功"
          />
          <ConfirmDialog
            open={successDialogOpen}
            onClose={() => {
              setSuccessDialogOpen(false);
              navigate(`/admin/member/topup?id=${userId}`);
            }}
            onConfirm={() => {
              setSuccessDialogOpen(false);
              navigate(`/admin/member/topup?id=${userId}`);
              fetchMemberAndUpperAgent();
            }}
            status="success"
            title="确认消息"
            message="登录成功"
          />
        </div>
      )}
      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={() => {
          setConfirmDialogOpen(false);
        }}
        onConfirm={onSubmit}
        status="confirm"
        title="确认消息"
        message="登录成功?"
      />
    </div>
  );
};

export default TopUp;
