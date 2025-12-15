import { getUpperLevelAgentRangeLimit } from "@/api/admin/bet";
import { getRoles } from "@/api/admin/role";
import { createUser } from "@/api/admin/user";
import { saveUserRateLimits } from "@/api/admin/userRateLimit";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Icons } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLoading } from "@/contexts/LoadingContext";
import { Role, UpperLevelAgentBetRange, User } from "@/types";
import { NewUserSchema } from "@/validation/admin/NewUserSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { InferType } from "yup";

const NewUser = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const { isLoading, setIsLoading } = useLoading();
  const [roles, setRoles] = useState<Role[]>([]);
  const [rolesId, setRolesId] = useState<number | string>();
  const [selectedRoleName, setSelectedRoleName] = useState<string | null>(null);
  const [betRange, setBetRange] = useState<UpperLevelAgentBetRange[]>([]);
  const [updownSubtype, setUpdownSubtype] = useState<string>("1");
  const [selectedBetRanges, setSelectedBetRanges] = useState<
    Record<number, number[]>
  >({});
  const didFetch = useRef(false);
  type FormValues = InferType<typeof NewUserSchema> & {
    upper_lower_type?: string | null;
    share?: number | null;
  };
  useEffect(() => {
    if (!didFetch.current) {
      fetchBetLimitRange();
      fetchRoles();
    }
  }, []);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(NewUserSchema) as any,
    defaultValues: {
      creator_account: loginUser?.account,
      account: "",
      name: "",
      password: "",
      password_confirmation: "",
      role_id: "",
      code_type: undefined,
      commission: 0.9,
      upper_lower_type: null,
      share: null,
    },
  });

  const fetchBetLimitRange = async () => {
    try {
      setIsLoading(true);
      const result = await getUpperLevelAgentRangeLimit(loginUser?.account);
      setBetRange(result.data.agentBetLimitRanges);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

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

  const groupedBetRanges = useMemo(() => {
    const grouped: Record<number, UpperLevelAgentBetRange[]> = {};

    betRange.forEach((item) => {
      if (!grouped[item.game_id]) {
        grouped[item.game_id] = [];
      }
      grouped[item.game_id].push(item);
    });

    Object.values(grouped).forEach((arr) =>
      arr.sort((a, b) => a.rate_limit_id - b.rate_limit_id)
    );

    return grouped;
  }, [betRange]);

  useEffect(() => {
    if (roles.length > 0) {
      const firstRoleId = String(roles[0].id);

      if (getValues("role_id") === "") {
        setValue("role_id", firstRoleId, { shouldValidate: true });
      }
    }
  }, [roles, getValues, setValue]);

  const onSubmit = async (data: FormValues) => {
    if (selectedRoleName === "agent" && !validateSelectedBetRanges()) return;
    setIsLoading(true);
    try {
      const bet_range = Object.values(selectedBetRanges).flat();
      const payload = {
        creator_account: data.creator_account,
        account: data.account,
        name: data.name,
        password: data.password,
        role_id: Number(rolesId),
        code_type: data.code_type,
        commission: Number(data.commission),
        upper_lower_type: updownSubtype,
        share: data.share ? Number(data.share) : undefined,
      };
      const result = await createUser(payload);
      const createdId = Number(result.data.user.id);
      const rateLimitPayload = {
        user_id: createdId,
        rate_limits: bet_range.map((id) => ({ rate_limit_id: id })),
      };
      await saveUserRateLimits(rateLimitPayload);
      toast.success("User created successfully!");
    } catch (error) {
      console.error("Submission failed:", error);
      toast.error("Failed to create user.");
    } finally {
      setIsLoading(false);
    }
  };

  const validateSelectedBetRanges = () => {
    for (const [gameIdStr, ranges] of Object.entries(groupedBetRanges)) {
      const gameId = Number(gameIdStr);
      const selected = selectedBetRanges[gameId];
      if (!selected || selected.length === 0) {
        toast.error(`請至少選擇一個投注範圍：${ranges[0].game_name}`);
        return false;
      }
    }
    return true;
  };

  useEffect(() => {
    if (selectedRoleName === "member") {
      setValue("upper_lower_type", null);
      setValue("share", null);
    }
  }, [selectedRoleName, setValue]);

  useEffect(() => {
    if (updownSubtype !== "1") {
      setValue("share", null);
    }
  }, [updownSubtype, setValue]);

  return (
    <div>
      <fieldset disabled={isLoading}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 md:grid-cols-1 sm:grid-cols-1 lg:grid-cols-3 gap-x-8 gap-y-6 mt-3 w-full">
            <div className="flex flex-col gap-6">
              <InputField
                id="creator_account"
                label="上级代理"
                defaultValue={loginUser?.account || ""}
                disabled={true}
                required={false}
                labelWidth="md:w-14"
                inputWidth="w-full"
                labelClassName="justify-end"
                registerProps={register("creator_account")}
                error={errors.creator_account?.message}
              />
              <InputField
                id="account"
                label="帐号"
                labelWidth="md:w-14"
                inputWidth="w-full"
                labelClassName="justify-end"
                required={false}
                placeholder="至少4码"
                registerProps={register("account")}
                error={errors.account?.message}
              />
              <InputField
                id="name"
                label="真实姓名"
                labelWidth="md:w-14"
                inputWidth="w-full"
                labelClassName="justify-end"
                required={false}
                registerProps={register("name")}
                error={errors.name?.message}
              />
              <InputField
                id="password"
                label="密码"
                type="password"
                required={false}
                placeholder="至少6码"
                labelWidth="md:w-14"
                inputWidth="w-full"
                labelClassName="justify-end"
                registerProps={register("password")}
                error={errors.password?.message}
              />
              <InputField
                id="password_confirmation"
                label="密码确认"
                type="password"
                required={false}
                labelWidth="md:w-14"
                inputWidth="w-full"
                labelClassName="justify-end"
                registerProps={register("password_confirmation")}
                error={errors.password_confirmation?.message}
              />
              <SelectField
                id="role_id"
                label="身分"
                options={roles.map((d) => ({
                  value: String(d.name),
                  label: d.chinese_name ?? "",
                }))}
                required={false}
                labelWidth="md:w-14"
                labelClassName="justify-end"
                selectWidth="w-full"
                className="mb-2"
                register={register("role_id")}
                onChange={(val) => {
                  const selectedRole = roles.find((r) => r.name === val);
                  console.log(selectedRole);
                  setSelectedRoleName(val);
                  setRolesId(selectedRole?.id);
                  setSelectedBetRanges({});
                }}
                error={errors.role_id?.message}
              />
            </div>
            <div className="flex flex-col gap-3">
              <div className="mb-3">
                <h3 className="font-medium mb-4">投注区间</h3>
                <div className="flex flex-col gap-3">
                  {Object.entries(groupedBetRanges).map(
                    ([gameIdStr, ranges]) => {
                      const gameId = Number(gameIdStr);
                      const gameName = ranges[0].game_name;

                      return (
                        <div
                          key={gameId}
                          className="flex flex-col sm:flex-row sm:items-start sm:gap-12 sm:md:w-full lg:w-200"
                        >
                          <Label className="text-sm font-medium w-full sm:w-28 md:w-32 lg:w-15">
                            {gameName}
                          </Label>
                          <div className="flex-1">
                            {selectedRoleName !== "agent" ? (
                              <RadioGroup
                                value={
                                  selectedBetRanges[gameId]?.[0]?.toString() ||
                                  ""
                                }
                                onValueChange={(val) =>
                                  setSelectedBetRanges((prev) => ({
                                    ...prev,
                                    [gameId]: [Number(val)],
                                  }))
                                }
                                orientation="horizontal"
                                className="flex flex-wrap gap-3"
                              >
                                {ranges.map((range) => (
                                  <div
                                    key={range.rate_limit_id}
                                    className="flex items-center gap-2"
                                  >
                                    <RadioGroupItem
                                      value={range.rate_limit_id.toString()}
                                      id={`rate-${gameId}-${range.rate_limit_id}`}
                                    />
                                    <Label
                                      htmlFor={`rate-${gameId}-${range.rate_limit_id}`}
                                    >
                                      {range.bet_range}
                                    </Label>
                                  </div>
                                ))}
                              </RadioGroup>
                            ) : (
                              <div className="flex flex-wrap gap-4">
                                {ranges.map((range) => (
                                  <div
                                    key={range.rate_limit_id}
                                    className="flex items-center gap-2"
                                  >
                                    <Checkbox
                                      id={`checkbox-${range.rate_limit_id}`}
                                      checked={
                                        selectedBetRanges[gameId]?.includes(
                                          range.rate_limit_id
                                        ) || false
                                      }
                                      onCheckedChange={(checked) => {
                                        setSelectedBetRanges((prev) => {
                                          const current = prev[gameId] || [];
                                          return {
                                            ...prev,
                                            [gameId]: checked
                                              ? [
                                                  ...current,
                                                  range.rate_limit_id,
                                                ]
                                              : current.filter(
                                                  (id) =>
                                                    id !== range.rate_limit_id
                                                ),
                                          };
                                        });
                                      }}
                                    />
                                    <Label
                                      htmlFor={`checkbox-${range.rate_limit_id}`}
                                    >
                                      {range.bet_range}
                                    </Label>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

              <div>
                <Label className="block mb-5">洗码设置</Label>
                <Controller
                  name="code_type"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup
                      {...field}
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      orientation="horizontal"
                      id="code_type"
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
              <div className="flex md:flex-row lg:flex-row sm:flex-col sm:items-start lg:justify-start lg:items-end w-full">
                <div>
                  <InputField
                    id="commission"
                    label="洗码值"
                    labelWidth="md:w-14"
                    inputWidth="w-70"
                    labelClassName="justify-end"
                    defaultValue="0.9"
                    required={false}
                    registerProps={register("commission")}
                    error={errors.commission?.message}
                  />
                </div>
                <div className="text-sm text-gray-500 whitespace-nowrap mt-1">
                  上级洗码值:0.9%
                </div>
              </div>
              {selectedRoleName !== "member" ? (
                <div className="mt-n2">
                  <Label className="block mb-3">上下分类型</Label>
                  <Controller
                    name="upper_lower_type"
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        {...field}
                        value={field.value ?? ""}
                        onValueChange={(val) => {
                          field.onChange(val);
                          setUpdownSubtype(val);
                        }}
                        orientation="horizontal"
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
                    )}
                  />
                </div>
              ) : (
                <div className="mt-n2">
                  <Label className="block mb-3">查看洗码</Label>
                  <RadioGroup
                    defaultValue="A"
                    orientation="horizontal"
                    id="new_radio"
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="0" id="yes" />
                      <Label htmlFor="yes">是</Label>
                    </div>
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="1" id="no" />
                      <Label htmlFor="no">否</Label>
                    </div>
                  </RadioGroup>
                </div>
              )}
              {updownSubtype === "1" && selectedRoleName !== "member" ? (
                <div className="flex md:flex-row lg:flex-row sm:flex-col sm:items-start lg:justify-start lg:items-end w-full">
                  <div>
                    <InputField
                      id="share"
                      label="占成"
                      labelWidth="md:w-14"
                      inputWidth="w-70"
                      labelClassName="justify-end"
                      defaultValue="10"
                      required={false}
                      registerProps={register("share")}
                      error={errors.share?.message}
                    />
                  </div>
                  <div className="text-sm text-gray-500 whitespace-nowrap mt-1">
                    上级占成:10%
                  </div>
                </div>
              ) : (
                <div className="flex items-center w-full gap-2"></div>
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
