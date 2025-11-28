//NewUser
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Icons } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import {
  RadioGroup,
  RadioGroupItem,
  RadioItemWithLabel,
} from "@/components/ui/radio-group";
import { useState } from "react";
import { useForm } from "react-hook-form";

type FormValues = {
  role_id: number;
};
interface User {
  id: number;
  account: string;
  password?: string;
}
const NewUser = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [adminAccount, setAdminAccount] = useState(loginUser?.account || "");
  const [value, setValue] = useState("");

  const { register, watch } = useForm<FormValues>();

  return (
    <div>
      <form className="flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 flex flex-col gap-4">
            <InputField
              id="admin_account"
              label="上级代理"
              defaultValue={adminAccount || ""}
              disabled={true}
              required={false}
              type="text"
            />
            <InputField
              id="account"
              label="帐号"
              type="text"
              required={false}
              placeholder="至少4码"
            />
            <InputField
              id="real_name"
              label="真实姓名"
              type="text"
              required={false}
            />
            <InputField
              id="password"
              label="密码"
              type="password"
              required={false}
              placeholder="至少6码"
            />
            <InputField
              id="password_confirmation"
              label="密码确认"
              type="password"
              required={false}
            />
            <SelectField
              id="role_id"
              label="身分"
              value={watch("role_id")}
              options={[
                { value: 6, label: "代理" },
                { value: 5, label: "会员" },
              ]}
              required={false}
              register={register("role_id")}
            />
          </div>
          <div className="flex-1 flex flex-col gap-6">
            <div>
              <h3 className="font-medium mb-2">投注区间</h3>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <Checkbox id="baccarat" />
                  <Label htmlFor="baccarat">百家乐 10-5000</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox id="dragon_tiger" />
                  <Label htmlFor="dragon-tiger">龙虎 10-5000</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox id="niuniu" />
                  <Label htmlFor="niuniu">牛牛 10-5000</Label>
                </div>
              </div>
            </div>
            <div>
              <Label className="block mb-1">洗码设置</Label>
              <RadioGroup defaultValue="comfortable" orientation="horizontal">
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="default" id="r1" />
                  <Label htmlFor="r1">Default</Label>
                </div>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="comfortable" id="r2" />
                  <Label htmlFor="r2">Comfortable</Label>
                </div>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="compact" id="r3" />
                  <Label htmlFor="r3">Compact</Label>
                </div>
              </RadioGroup>
              <RadioGroup
                value={value}
                onValueChange={setValue}
                orientation="horizontal"
              >
                <RadioItemWithLabel
                  value="a"
                  label="Option A"
                  labelPosition="right"
                />
                <RadioItemWithLabel
                  value="b"
                  label="Option B"
                  labelPosition="right"
                />
                <RadioItemWithLabel
                  value="c"
                  label="Option C"
                  labelPosition="right"
                />
              </RadioGroup>
            </div>
            {/* <div>
              <Label className="block mb-1">洗码设置</Label>
              <div className="flex gap-6">
                <Radio name="wash_code" value="single" label="单边洗码" />
                <Radio name="wash_code" value="double" label="双边洗码" />
              </div>
            </div>
            <div>
              <InputField id="wash_value" label="洗码值" type="text" required />
              <span className="text-sm text-gray-500">上级洗码值:0.9%</span>
            </div>
            <div>
              <Label className="block mb-1">上下分类型</Label>
              <div className="flex gap-6">
                <Radio name="deposit_type" value="actual" label="按实上分" />
                <Radio name="deposit_type" value="ratio" label="比例上分" />
              </div>
            </div> */}
            <div>
              <InputField id="share" label="占成" type="text" required />
              <span className="text-sm text-gray-500">上级占成:10%</span>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-start gap-2">
          <Button variant="secondary" type="button">
            <Icons.undo2 />
            Cancel
          </Button>
          <Button variant="info" type="submit">
            <Icons.save />
            Save
          </Button>
        </div>
      </form>
    </div>
  );
};

export default NewUser;
