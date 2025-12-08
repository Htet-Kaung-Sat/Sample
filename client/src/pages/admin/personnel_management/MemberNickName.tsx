import { getUser, updateUser } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { nickName } from "@/validation/admin/nickNameSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { InferType } from "yup";

const NickName = () => {
  type FormValues = InferType<typeof nickName>;
  const { isLoading, setIsLoading } = useLoading();
  const [searchParams] = useSearchParams();
  const memberId = searchParams.get("id");
  const didFetch = useRef(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [formDataCache, setFormDataCache] = useState<FormValues | null>(null);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(nickName),
    defaultValues: {
      nick_name: "",
    },
  });

  const onSubmitValidate = (data: FormValues) => {
    setConfirmDialogOpen(true);
    setFormDataCache(data);
  };

  const fetchMember = async () => {
    try {
      setIsLoading(true);
      if (memberId) {
        const result = await getUser(Number(memberId));
        setValue("nick_name", result.nick_name);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!didFetch.current) {
      fetchMember();
      didFetch.current = true;
    }
  }, []);

  const onSubmit = async () => {
    setIsLoading(true);
    setConfirmDialogOpen(false);
    if (!formDataCache) {
      toast.error("Information Lost");
      return;
    }
    try {
      setIsLoading(false);
      setSuccessDialogOpen(true);
      const payload = {
        nick_name: formDataCache.nick_name.trim(),
      };
      await updateUser(Number(memberId), payload);
    } catch (err) {
      const error = err as AxiosError<{ errors: Record<string, string[]> }>;
      console.error("Error In Changing Balance", error);
      toast.error("Please review the problems below.");
      setIsLoading(false);
      setErrorDialogOpen(true);
    }
  };

  return (
    <div>
      {!errorDialogOpen && !successDialogOpen ? (
        <fieldset disabled={isLoading}>
          <form onSubmit={handleSubmit(onSubmitValidate)}>
            <div className="w-100">
              <InputField
                id="nick_name"
                label="昵称"
                type="text"
                required={true}
                registerProps={register("nick_name")}
                error={errors.nick_name?.message}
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
              navigate("/admin/user_management/member");
            }}
            status="fail"
            title="错误消息"
            message="登录成功"
          />
          <ConfirmDialog
            open={successDialogOpen}
            onClose={() => {
              setSuccessDialogOpen(false);
            }}
            onConfirm={() => {
              setSuccessDialogOpen(false);
              navigate("/admin/user_management/member");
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

export default NickName;
