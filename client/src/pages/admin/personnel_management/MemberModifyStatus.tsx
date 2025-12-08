import { getUser } from "@/api/admin/user";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const ModifyStatus = () => {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("id");
  const didFetch = useRef(false);
  const [userAccount, setUserAccount] = useState("");
  const navigate = useNavigate();

  const fetchMember = async () => {
    if (!userId) return;
    try {
      const response = await getUser(Number(userId));
      setUserAccount(response.account);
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
  return (
    <div>
      <form>
        <div className="flex flex-col gap-4 w-100 p-5">
          <div>
            <InputField
              id="account"
              label="登錄名"
              type="text"
              required={false}
              defaultValue={userAccount || ""}
              disabled={true}
            />
          </div>
          <div>
            <SelectField
              id="role_id"
              label="狀態"
              options={[
                { value: 0, label: "正常" },
                { value: 1, label: "停权" },
                { value: 2, label: "冻结" },
              ]}
              required={false}
            />
          </div>
          <div>
            <SelectField
              id="role_id"
              label="鎖定"
              options={[
                { value: 0, label: "正常" },
                { value: 1, label: "锁定" },
              ]}
              required={false}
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
            <Button variant="info" type="submit">
              <Icons.save />
              Save
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ModifyStatus;
