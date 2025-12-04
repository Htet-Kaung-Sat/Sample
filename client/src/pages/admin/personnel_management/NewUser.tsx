import { getRoles } from "@/api/admin/role";
import { createUser } from "@/api/admin/user";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Icons } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLoading } from "@/contexts/LoadingContext";
import { Role, User } from "@/types";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

type FormValues = {
  creator_account: string;
  account: string;
  name: string;
  password: string;
  password_confirmation: string;
  role_id: string;
  baccarat: boolean;
  dragon_tiger: boolean;
  niuniu: boolean;
  code_washing: "0" | "1";
  wash_code_value: number;
  share?: number;
};

const NewUser = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const { isLoading, setIsLoading } = useLoading();
  const [roles, setRoles] = useState<Role[]>([]);

  const [creatorAccount, setCreatorAccount] = useState(
    loginUser?.account || ""
  );
  const [updownSubtype, setUpdownSubtype] = useState<string>("1");

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const result = await getRoles({
        roleNames: "agent, member",
      });
      setRoles(result.data.roles || []);
    } catch (error) {
      toast.error("Something went wrong.");
      console.error("Failed to fetch roles", error);
    }
  };

  const { register, handleSubmit, getValues, setValue, control } =
    useForm<FormValues>({
      defaultValues: {
        creator_account: loginUser?.account,
        account: "",
        name: "",
        password: "",
        password_confirmation: "",
        role_id: "",
        baccarat: false,
        dragon_tiger: false,
        niuniu: false,
        code_washing: "0",
        wash_code_value: 0.9,
        share: 10,
      },
    });

  useEffect(() => {
    if (roles.length > 0) {
      const firstRoleId = String(roles[0].id);

      if (getValues("role_id") === "") {
        setValue("role_id", firstRoleId, { shouldValidate: true });
      }
    }
  }, [roles, getValues, setValue]);

  const handleRadioChange = (value: string) => {
    setUpdownSubtype(value);
  };

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    try {
      const finalData: User = {
        account: data.account,
        name: data.name,
        password: data.password,
        role_id: Number(data.role_id),
        creator_account: data.creator_account,
      };
      if (updownSubtype === "1") {
        const processedShare = data.share
          ? Number(data.share) / 100
          : undefined;
        if (processedShare) {
          finalData.share = processedShare;
        }
      }
      const result = await createUser(finalData);
      console.log(result);
    } catch (error) {
      console.error("Submission failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <fieldset disabled={isLoading}>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 flex flex-col gap-4">
              <InputField
                id="creator_account"
                label="上级代理"
                defaultValue={creatorAccount || ""}
                disabled={true}
                required={false}
                type="text"
                registerProps={register("creator_account")}
              />
              <InputField
                id="account"
                label="帐号"
                type="text"
                required={false}
                placeholder="至少4码"
                registerProps={register("account")}
              />
              <InputField
                id="name"
                label="真实姓名"
                type="text"
                required={false}
                registerProps={register("name")}
              />
              <InputField
                id="password"
                label="密码"
                type="password"
                required={false}
                placeholder="至少6码"
                registerProps={register("password")}
              />
              <InputField
                id="password_confirmation"
                label="密码确认"
                type="password"
                required={false}
                registerProps={register("password_confirmation")}
              />
              <SelectField
                id="role_id"
                label="身分"
                options={roles.map((d) => ({
                  value: String(d.id),
                  label: d.chinese_name ?? "",
                }))}
                required={false}
                selectWidth="w-full"
                className="mb-2"
                register={register("role_id")}
              />
            </div>
            <div className="flex-1 flex flex-col gap-6">
              <div className="mb-4">
                <h3 className="font-medium mb-4">投注区间</h3>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <Controller
                      name="baccarat"
                      control={control}
                      render={({ field }) => (
                        <Checkbox
                          id="baccarat"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                        />
                      )}
                    />
                    <Label htmlFor="baccarat">百家乐 10-5000</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Controller
                      name="dragon_tiger"
                      control={control}
                      render={({ field }) => (
                        <Checkbox
                          id="dragon_tiger"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                        />
                      )}
                    />
                    <Label htmlFor="dragon-tiger">龙虎 10-5000</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Controller
                      name="niuniu"
                      control={control}
                      render={({ field }) => (
                        <Checkbox
                          id="niuniu"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                        />
                      )}
                    />
                    <Label htmlFor="niuniu">牛牛 10-5000</Label>
                  </div>
                </div>
              </div>
              <div>
                <Label className="block mb-5">洗码设置</Label>
                {/* <RadioGroup
                  defaultValue="0"
                  orientation="horizontal"
                  id="code_washing"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem
                      value="0"
                      id="unilateral"
                      {...register("code_washing")}
                    />
                    <Label htmlFor="unilateral">单边洗码</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <RadioGroupItem
                      value="1"
                      id="bilateral"
                      {...register("code_washing")}
                    />
                    <Label htmlFor="bilateral">双边洗码</Label>
                  </div>
                </RadioGroup> */}
                <Controller
                  name="code_washing"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup
                      {...field}
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      orientation="horizontal"
                      id="code_washing"
                    >
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="0" id="unilateral" />
                        <Label htmlFor="unilateral">单边洗码</Label>
                      </div>
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="1" id="bilateral" />
                        <Label htmlFor="bilateral">双边洗码</Label>
                      </div>
                    </RadioGroup>
                  )}
                />
              </div>
              <div
                className="flex items-center w-full gap-2"
                style={{ marginTop: "2px" }}
              >
                <div className="flex-1">
                  <InputField
                    id="wash_code_value"
                    label="洗码值"
                    type="text"
                    defaultValue="0.9"
                    required={false}
                    registerProps={register("wash_code_value")}
                  />
                </div>
                <span className="text-sm text-gray-500 whitespace-nowrap pt-6">
                  上级洗码值:0.9%
                </span>
              </div>
              <div className="mt-n2">
                <Label className="block mb-3">上下分类型</Label>
                <RadioGroup
                  defaultValue="1"
                  orientation="horizontal"
                  id="updown_subtype"
                  value={updownSubtype}
                  onValueChange={handleRadioChange}
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="0" id="realpoint" />
                    <Label htmlFor="realpoint">按实上分</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="1" id="proportional" />
                    <Label htmlFor="proportional">比例上分</Label>
                  </div>
                </RadioGroup>
              </div>
              {updownSubtype === "1" && (
                <div className="flex items-center w-full gap-2">
                  <div className="flex-1">
                    <InputField
                      id="share"
                      label="占成"
                      type="text"
                      defaultValue="10"
                      required={false}
                      registerProps={register("share")}
                    />
                  </div>
                  <span className="text-sm text-gray-500 whitespace-nowrap pt-6">
                    上级占成:10%
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="info" type="submit" disabled={isLoading}>
              {isLoading ? (
                <Icons.loader2 className="animate-spin" />
              ) : (
                <Icons.save />
              )}
              确认送出
            </Button>
          </div>
        </form>
      </fieldset>
    </div>
  );
};

export default NewUser;
