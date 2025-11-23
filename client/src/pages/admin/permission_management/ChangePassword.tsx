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

      navigate("/admin/change_password", {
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
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="w-1/3">
              <InputField
                id="account"
                label="管理员帐号"
                type="text"
                defaultValue={user?.account || ""} 
                disabled={true}
                required={false}
                registerProps={register("account")}
              />
            </div>
            <div className="w-1/3">
              <InputField
                id="name"
                label="管理员名称"
                type="text"
                required={false}
                registerProps={register("name")}
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1/3">
                <InputField
                  id="password"
                  label="管理员密码"
                  type="password"
                  required={false}
                  defaultValue={user?.password || ""} 
                  registerProps={register("password")}
                />
              </div>
              <Icons.question size={20} className="mt-4" />
              <span className="text-lg mt-4 text-black">
                变更数据请输入後台登录密码。
              </span>
            </div>
            <div className="w-1/3">
              <InputField
                id="new_password"
                label="新管理员密码"
                type="password"
                required={false}
                registerProps={register("new_password")}
              />
            </div>
            <div className="w-1/3">
              <InputField
                id="confirm_password"
                label="再次确认密码"
                type="password"
                required={false}
                registerProps={register("confirm_password")}
              />
            </div>
            <div className="w-full flex gap-1 mt-2">
              <Button
                variant="ghost"
                type="button"
                onClick={() => navigate("/admin/password")}
              >
                <Icons.arrowLeft />
                Back
              </Button>
              <Button variant="info" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Icons.loader2 className="animate-spin" />
                ) : (
                  <Icons.save />
                )}
                Save
              </Button>
            </div>
          </form>
        </fieldset>
      ) :
      ( 
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen || successDialogOpen ? "bg-gray-200" : "bg-[#483e39]"
          }`}
        >
          {/* Error Dialog */}
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => setErrorDialogOpen(false)}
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
