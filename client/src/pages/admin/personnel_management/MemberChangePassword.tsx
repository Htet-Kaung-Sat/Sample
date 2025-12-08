import { getUser, updateUser, updateUserPayload } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { userChangePasswordSchema } from "@/validation/admin/userChangePasswordSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { InferType } from "yup";

const ChangePassword = () => {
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
  type FormValues = InferType<typeof userChangePasswordSchema>;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(userChangePasswordSchema),
    defaultValues: {
      account: "",
      new_password: "",
      confirm_password: "",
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
    if (
      formDataCache.new_password &&
      formDataCache.new_password !== formDataCache.confirm_password
    ) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    setIsLoading(true);
    try {
      const passwordToSend = formDataCache.new_password?.trim()
        ? formDataCache.new_password.trim()
        : formDataCache.confirm_password?.trim()
        ? formDataCache.confirm_password.trim()
        : undefined;
      const payload: updateUserPayload = {
        account: formDataCache.account,
        ...(passwordToSend ? { password: passwordToSend } : {}),
      };
      const response = await updateUser(Number(user?.id), payload);

      setIsLoading(false);
      navigate("/admin/user_management/member", {
        state: { message: response.message },
      });
    } catch (err) {
      const error = err as AxiosError<{ errors: Record<string, string[]> }>;
      console.error("Error Changing user's password", error);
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
            <div className="flex flex-col gap-4 w-100 p-5">
              <div>
                <InputField
                  id="account"
                  label="登錄名"
                  type="text"
                  required={false}
                  readOnly
                  registerProps={register("account")}
                  error={errors.account?.message}
                />
              </div>
              <div>
                <InputField
                  id="new_password"
                  label="新密碼"
                  type="password"
                  required={false}
                  placeholder="至少6码"
                  registerProps={register("new_password")}
                  error={errors.new_password?.message}
                />
              </div>
              <div>
                <InputField
                  id="confirm_password"
                  label="確認密碼"
                  type="password"
                  registerProps={register("confirm_password")}
                  required={false}
                  error={errors.confirm_password?.message}
                />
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
              console.log("Confirmed unlock action");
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
      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={() => {
          setConfirmDialogOpen(false);
          navigate("/admin/member/user_change_password");
        }}
        onConfirm={onSubmit}
        status="confirm"
        title="确认消息"
        message="登录成功?"
      />
    </div>
  );
};

export default ChangePassword;
