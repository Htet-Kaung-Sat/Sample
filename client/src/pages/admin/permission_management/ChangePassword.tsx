import { useEffect, useState } from "react";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getUser, updateUser, updateUserPayload, /* updateUser, updateUserPayload */ } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

interface User {
  id: number;
  account: string;
  password?: string;
}

type FormValues = {
  account: string;
  name: string;
  password?: string;
  new_password?: string;
  confirm_password?: string;
};

const ChangePassword = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const { isLoading, setIsLoading } = useLoading();
  const [user, setUser] = useState<User| null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    /* getValues,
    formState: { errors }, */
  } = useForm<FormValues>({
    defaultValues: {
      account: "",
      name: "",
      password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    setErrorMessage(null);
    if (!loginUser?.id) return;
    try {
      const data = await getUser(Number(loginUser.id));
      console.log(data, errorMessage);
      setUser(data);
      reset({
        account: data.account || "",
        name: "",
        password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (error) {
      toast.error("Something went wrong.");
      console.error("Failed to fetch user account", error);
    }
  };

  const onSubmit = async (formData: FormValues) => {
    console.log(formData)
    if (!loginUser?.id) {
      toast.error("Login user not found.");
      return;
    }
    if (formData.new_password && formData.new_password !== formData.confirm_password) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    setIsLoading(true);
    try {
      const passwordToSend = formData.new_password?.trim()
        ? formData.new_password.trim()
        : formData.password?.trim()
        ? formData.password.trim()
        : undefined;
       const payload: updateUserPayload = {
        name: formData.name,
        account: formData.account,
        ...(passwordToSend ? { password: passwordToSend } : {}),
      };
      const response = await updateUser(loginUser.id, payload);

      navigate("/admin", {
        state: { message: response.message },
      });
    } catch (err) {
      const error = err as AxiosError<{ errors: Record<string, string[]> }>;
      console.error("Error updating user", error);
      toast.error("Please review the problems below.");
      setIsLoading(false);
      setErrorDialogOpen(true);
      setSuccessDialogOpen(true)
    }
  };

  return (
    <div>
      {!errorDialogOpen && !successDialogOpen ? (
        <fieldset disabled={isLoading}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex flex-col gap-4">
              <div className="w-full max-w-[500px]">
                <InputField
                  id="account"
                  label="管理员帐号"
                  type="text"
                  defaultValue={user?.account || ""}
                  disabled={true}
                  required={false}
                  horizontal={true}
                  registerProps={register("account")}
                />
              </div>
              <div className="w-full max-w-[500px]">
                <InputField
                  id="name"
                  label="管理员名称"
                  type="text"
                  required={false}
                  horizontal={true}
                  placeholder="管理员名称"
                  registerProps={register("name")}
                />
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px] max-w-[500px]">
                  <InputField
                    id="password"
                    label="管理员密码"
                    type="password"
                    required={false}
                    horizontal={true}
                    placeholder="管理员密码"
                    defaultValue={user?.password || ""}
                    registerProps={register("password")}
                  />
                </div>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <Icons.question size={20} />
                  <span className="text-base text-black">
                    变更数据请输入後台登录密码。
                  </span>
                </div>
              </div>
              <div className="w-full max-w-[500px]">
                <InputField
                  id="new_password"
                  label="新管理员密码"
                  type="password"
                  required={false}
                  horizontal={true}
                  placeholder="新管理员密码"
                  registerProps={register("new_password")}
                />
              </div>

              <div className="w-full max-w-[500px]">
                <InputField
                  id="confirm_password"
                  label="再次确认密码"
                  type="password"
                  required={false}
                  horizontal={true}
                  placeholder="再次确认密码"
                  registerProps={register("confirm_password")}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button
                variant="info"
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Icons.loader2 className="animate-spin" />
                ) : (
                  <Icons.save />
                )}
                确认送出
              </Button>
              <Button
                variant="destructive"
                type="button"
                onClick={() => navigate("/admin")}
              >
                <Icons.cross />
                取消返回
              </Button>
            </div>
          </form>
        </fieldset>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen || successDialogOpen ? "bg-gray-200" : "bg-[#483e39]"
          }`}
        >
          {/* Error Dialog */}
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => setErrorDialogOpen(false)}
            onConfirm={() => {
              console.log("Confirmed unlock action");
              setErrorDialogOpen(false);
            }}
            status="error"
            title="错误消息"
            message={errorMessage ?? ""}
          />
          {/* Success Dialog */}
          <ConfirmDialog
            open={successDialogOpen}
            onClose={() => {
              setSuccessDialogOpen(false);
              navigate("/admin");
            }}
            onConfirm={() => {
              console.log("Confirmed unlock action");
              setErrorDialogOpen(false);
            }}
            status="success"
            title="确认消息"
            message="登录成功"
          />
        </div>
      )}
    </div>
  );
};

export default ChangePassword;
