import { getUser, getUsers, updateUserBalance } from "@/api/admin/user";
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
import { User } from "@/types/User";
import { getPublicIp } from "@/utils/PublicIp";
import { TopUpSchema } from "@/validation";
import { translateError } from "@/validation/messages/translateError";
import { yupResolver } from "@hookform/resolvers/yup";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { Controller, Resolver, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { InferType } from "yup";

const TopUp = () => {
  const [upperLowerUsers, setUpperLowerUsers] = useState<User[]>([]);
  const [upperUser, setUpperUser] = useState<User>();
  const [lowerUser, setLowerUser] = useState<User>();
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [path, setPath] = useState("");
  const { isLoading, setIsLoading } = useLoading();
  const [formDataCache, setFormDataCache] = useState<FormValues | null>(null);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const didFetch = useRef(false);
  const { t } = useTranslation();
  type FormValues = InferType<typeof TopUpSchema> & {
    actual_amount: number | undefined;
    operator_user_id: number | undefined;
    operated_user_id: number | undefined;
    action: string;
    ip_location: string;
  };

  useEffect(() => {
    if (!didFetch.current) {
      if (location.pathname.includes("agent")) {
        setPath("agent");
      } else if (location.pathname.includes("member")) {
        setPath("member");
      }
      fetchUpperLowerUsers();
      didFetch.current = true;
    }
  }, []);

  const {
    register,
    watch,
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: yupResolver(TopUpSchema) as unknown as Resolver<FormValues>,
    defaultValues: {
      amount: 0,
      status: "",
      remark: "",
    },
  });
  const amount = watch("amount");

  const fetchUpperLowerUsers = async () => {
    try {
      setIsLoading(true);
      const data = await getUser(Number(id));
      const payload = {
        accounts: `${String(data.creator_account)}, ${String(data.account)}`,
        order: "id:ASC",
      };
      const result = await getUsers(payload);
      setUpperLowerUsers(result.data.users ?? []);
      const upperUserData = result.data.users.find(
        (u) => u.account === String(data.creator_account)
      );
      setUpperUser(upperUserData);
      const lowerUserData = result.data.users.find(
        (u) => u.account === String(data.account)
      );
      setLowerUser(lowerUserData);
      setIsLoading(false);
    } catch (error) {
      if (error === "prohibited") {
        setProhibited(true);
        setIsLoading(true);
        return false;
      } else {
        if (error === "illegal") {
          setIllegal(true);
          setErrorMessage(t("dialog_illegal"));
        } else if (error instanceof AxiosError) {
          setErrorMessage(error.response?.data?.message ?? String(error));
        } else {
          setErrorMessage(String(error));
        }
        setErrorDialogOpen(true);
        setIsLoading(false);
      }
    }
  };

  const onSubmitValidate = (data: FormValues) => {
    setConfirmDialogOpen(true);
    setFormDataCache(data);
  };

  const onSubmit = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setConfirmDialogOpen(false);
    const ip_location = await getPublicIp();
    try {
      const payload: FormValues = {
        actual_amount: Number(formDataCache?.amount),
        amount:
          lowerUser?.share_rate && lowerUser.share_rate !== 0
            ? Number(formDataCache?.amount)
              ? Number(formDataCache?.amount) /
                ((100 - lowerUser?.share_rate) / 100)
              : 0
            : Number(formDataCache?.amount)
            ? Number(formDataCache?.amount)
            : 0,
        status: formDataCache?.status?.trim() || "",
        remark: formDataCache?.remark?.trim() || "",
        operator_user_id: upperUser?.id,
        operated_user_id: lowerUser?.id,
        action: formDataCache?.status === "1" ? "points_boost" : "deposit",
        ip_location: ip_location,
      };
      await updateUserBalance(payload);
      setIsLoading(false);
      setSuccessDialogOpen(true);
    } catch (error) {
      if (error === "prohibited") {
        setProhibited(true);
        setIsLoading(true);
        return false;
      } else {
        if (error === "illegal") {
          setIllegal(true);
          setErrorMessage(t("dialog_illegal"));
        } else if (error instanceof AxiosError) {
          setErrorMessage(
            error.response?.data?.message || t("t_error_message")
          );
        } else {
          setErrorMessage(String(error));
        }
        setErrorDialogOpen(true);
        setIsLoading(false);
      }
    }
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "account",
      header: t("t_account"),
    },
    {
      accessorKey: "balance",
      header: t("t_balance"),
    },
  ];

  return (
    <div>
      {!illegal && !prohibited ? (
        <div className="relative min-h-[400px]">
          {path === "agent" && (
            <div className="overflow-x-auto max-h-[500px] mb-2 rounded-md border">
              <Table>
                <TableBody>
                  <TableRow className="border-b">
                    <TableHead className="bg-gray-300 text-center w-1/2 border-r font-bold text-black">
                      {t("t_share_type")}
                    </TableHead>
                    <TableCell className="text-center w-1/2 text-black">
                      {lowerUser?.share_type
                        ? t("t_share_true")
                        : t("t_share_false")}
                    </TableCell>
                  </TableRow>
                  <TableRow className="border-b">
                    <TableHead className="bg-gray-300 text-center w-1/2 border-r font-bold text-black">
                      {t("t_share_rate")}
                    </TableHead>
                    <TableCell className="text-center w-1/2 text-black">
                      {lowerUser?.share_rate
                        ? lowerUser?.share_rate + "%"
                        : "0%"}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
          <div className="overflow-x-auto max-h-[500px]">
            <DataTable columns={columns} data={upperLowerUsers} />
          </div>
          <fieldset disabled={isLoading}>
            <form onSubmit={handleSubmit(onSubmitValidate)}>
              <div className="overflow-x-auto max-h-[500px] mt-10 rounded-md border">
                <Table>
                  <TableHeader className="bg-black">
                    <TableRow>
                      <TableHead className="!text-center !text-white">
                        {t("t_amount")}
                      </TableHead>
                      <TableHead className="!text-center !text-white">
                        {t("t_share_amount")}
                      </TableHead>
                      <TableHead className="!text-center !text-white">
                        {t("t_source")}
                      </TableHead>
                      <TableHead className="!text-center !text-white">
                        {t("t_remark")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="!text-center w-120">
                        <InputField
                          id="amount"
                          label=""
                          labelWidth=""
                          type="number"
                          required={false}
                          registerProps={register("amount")}
                          placeholder="0"
                          error={translateError(t, "t_amount", errors.amount)}
                        />
                      </TableCell>
                      <TableCell className="!text-center w-80">
                        <span className="text-lg">
                          {lowerUser?.share_rate && lowerUser.share_rate !== 0
                            ? parseFloat(Number(amount).toFixed(3)).toString()
                              ? parseFloat(
                                  (
                                    Number(amount) /
                                    ((100 - lowerUser?.share_rate) / 100)
                                  ).toFixed(3)
                                ).toString()
                              : 0
                            : parseFloat(Number(amount).toFixed(3)).toString()
                            ? parseFloat(Number(amount).toFixed(3)).toString()
                            : 0}
                        </span>
                      </TableCell>
                      <TableCell className="!text-center w-80">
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
                                  <ErrorTooltip
                                    error={translateError(
                                      t,
                                      "t_source",
                                      errors.status
                                    )}
                                  >
                                    <SelectTrigger
                                      className={`w-full ${
                                        fieldState.error
                                          ? "!border-red-400 !ring-red-400 !focus:ring-red-400 !focus-visible:ring-red-200"
                                          : "!focus:ring-blue-500 !focus-visible:ring-blue-200"
                                      }`}
                                    >
                                      <SelectValue
                                        placeholder={t("common_please_select")}
                                      />
                                    </SelectTrigger>
                                  </ErrorTooltip>
                                  <SelectContent>
                                    <SelectItem value="1">
                                      {t("t_point_up")}
                                    </SelectItem>
                                    <SelectItem value="2">
                                      {t("t_point_down")}
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </>
                            )}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="!text-center w-150">
                        <InputField
                          id="remark"
                          label=""
                          labelWidth=""
                          type="text"
                          required={false}
                          registerProps={register("remark")}
                          error={translateError(t, "t_remark", errors.remark)}
                        />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="info" type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <Icons.loader2 className="animate-spin" />
                  ) : (
                    <Icons.save />
                  )}
                  {t("common_submit")}
                </Button>
                <Button
                  variant="destructive"
                  type="button"
                  onClick={() => {
                    if (location.pathname.includes("user_search")) {
                      navigate(`/admin/user_search`);
                    } else {
                      navigate(`/admin/user_management/${path}`);
                    }
                  }}
                >
                  <Icons.cross />
                  {t("common_destructive")}
                </Button>
              </div>
            </form>
          </fieldset>
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => setErrorDialogOpen(false)}
            status="fail"
            message={errorMessage ?? ""}
          />
          <ConfirmDialog
            open={successDialogOpen}
            onClose={() => {
              setSuccessDialogOpen(false);
              reset();
              fetchUpperLowerUsers();
            }}
            status="success"
            message={t("t_succes_modify")}
          />
          <ConfirmDialog
            open={confirmDialogOpen}
            onClose={() => setConfirmDialogOpen(false)}
            onConfirm={onSubmit}
            status="confirm"
          />
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen ? "bg-gray-200" : "bg-[#483e39]"
          }`}
        >
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              navigate("/admin");
            }}
            status="fail"
            message={errorMessage ?? ""}
          />
        </div>
      )}
    </div>
  );
};

export default TopUp;
