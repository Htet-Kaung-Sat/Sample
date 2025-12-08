import { getUser } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const RedLimitConfiguration = () => {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("id");
  const didFetch = useRef(false);
  const [user, setUser] = useState<User | null>(null);
  const [formDataCache, setFormDataCache] = useState<FormValues | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const { isLoading, setIsLoading } = useLoading();
  const navigate = useNavigate();

  type FormValues = {
    account: string;
    role_name: string;
  };

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      account: "",
    },
  });

  const onSubmitValidate = (data: FormValues) => {
    setConfirmDialogOpen(true);
    setFormDataCache(data);
  };

  const fetchMember = async () => {
    if (!userId) return;
    try {
      const data = await getUser(Number(userId));
      setUser(data);
      setValue("account", data.account);
      setValue("role_name", (data as any).role?.chinese_name);
    } catch (error) {
      toast.error("Something went wrong.");
      console.error("Failed to fetch user account", error);
    }
  };

  useEffect(() => {
    if (userId && !didFetch.current) {
      fetchMember();
      didFetch.current = true;
    }
  }, [userId]);

  const onSubmit = async () => {
    if (!formDataCache) {
      toast.error("Information removed");
      return;
    }
    setIsLoading(true);
    try {
      navigate("/admin/user_change_password");
    } catch (err) {
      const error = err as AxiosError<{ errors: Record<string, string[]> }>;
      console.error("Error Changing user's data", error);
      toast.error("Please review the problems below.");
      setIsLoading(false);
      setErrorDialogOpen(true);
      setSuccessDialogOpen(true);
    }
  };

  return (
    <div>
      {!errorDialogOpen && !successDialogOpen ? (
        <fieldset disabled={isLoading}>
          <form onSubmit={handleSubmit(onSubmitValidate)}>
            <div className="flex flex-col gap-4 w-200 p-5">
              <div>
                <InputField
                  id="account"
                  label="帳號"
                  type="text"
                  required={false}
                  readOnly
                  registerProps={register("account")}
                  error={errors.account?.message}
                />
              </div>
              <div>
                <InputField
                  id="role_name"
                  label="登錄名"
                  type="text"
                  required={false}
                  readOnly
                  registerProps={register("role_name")}
                  error={errors.account?.message}
                />
              </div>
              <h3>投注區間</h3>
              <div className="flex flex-row gap-12">
                <Label className="text-sm font-medium">龙虎</Label>
                <RadioGroup
                  defaultValue="admin"
                  className="flex flex-row gap-5"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem id="admin" value="admin" />
                    <Label htmlFor="admin" className="cursor-pointer">
                      10-5000
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <RadioGroupItem id="manager" value="manager" />
                    <Label htmlFor="manager" className="cursor-pointer">
                      100-10000
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <RadioGroupItem id="staff" value="staff" />
                    <Label htmlFor="staff" className="cursor-pointer">
                      500-50000
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="flex flex-row gap-12">
                <Label className="text-sm font-medium">牛牛</Label>
                <RadioGroup
                  defaultValue="admin"
                  className="flex flex-row gap-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem id="admin" value="admin" />
                    <Label htmlFor="admin" className="cursor-pointer">
                      10-5000
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <RadioGroupItem id="manager" value="manager" />
                    <Label htmlFor="manager" className="cursor-pointer">
                      100-10000
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <RadioGroupItem id="staff" value="staff" />
                    <Label htmlFor="staff" className="cursor-pointer">
                      500-50000
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="flex flex-row gap-9">
                <Label className="text-sm font-medium">百家乐</Label>
                <RadioGroup
                  defaultValue="admin"
                  className="flex flex-row gap-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem id="admin" value="admin" />
                    <Label htmlFor="admin" className="cursor-pointer">
                      10-5000
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <RadioGroupItem id="manager" value="manager" />
                    <Label htmlFor="manager" className="cursor-pointer">
                      100-10000
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <RadioGroupItem id="staff" value="staff" />
                    <Label htmlFor="staff" className="cursor-pointer">
                      500-50000
                    </Label>
                  </div>
                </RadioGroup>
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
              setErrorDialogOpen(false);
            }}
            status="fail"
            title="错误消息"
            message="登录成功"
          />
          <ConfirmDialog
            open={successDialogOpen}
            onClose={() => {
              setSuccessDialogOpen(false);
              navigate("/admin/user_management/member");
            }}
            onConfirm={() => {
              setErrorDialogOpen(false);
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
          navigate("/adminuser_management/member");
        }}
        onConfirm={onSubmit}
        status="confirm"
        title="确认消息"
        message="登录成功?"
      />
    </div>
  );
};

export default RedLimitConfiguration;
