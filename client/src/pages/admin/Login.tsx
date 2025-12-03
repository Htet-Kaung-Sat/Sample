import { adminLogin } from "@/api/admin/auth";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { TypographyH1 } from "@/components/ui/typographyH1";
import { getDeviceInfo } from "@/utils/deviceInfo";
import { getPublicIp } from "@/utils/publicIp";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";

const Login = () => {
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const navigate = useNavigate();
  const [remember, setRemember] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const { equipment, browser } = getDeviceInfo();
    const ip_address = await getPublicIp();

    try {
      const data = await adminLogin({
        account,
        password,
        equipment,
        browser,
        ip_address,
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("account", data.account);
      localStorage.setItem("loginUser", JSON.stringify(data));
      setSuccessDialogOpen(true);
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        setErrorMessage(error.response?.data?.message || "Login failed");
        setErrorDialogOpen(true);
      } else {
        setErrorMessage("帐号密码错误");
        setErrorDialogOpen(true);
      }
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
        errorDialogOpen || successDialogOpen ? "bg-gray-200" : "bg-[#483e39]"
      }`}
    >
      {!errorDialogOpen && !successDialogOpen && (
        <div className="w-full max-w-lg">
          <TypographyH1 className="mb-6 text-center text-white mb-18">
            新金宝
          </TypographyH1>
          <form onSubmit={handleLogin} className="space-y-4 text-left px-6">
            <div className="flex text-white items-center gap-3">
              <Icons.user />
              <Input
                id="account"
                type="text"
                placeholder="帐号"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                required
                className="bg-white text-black"
              />
            </div>
            <div className="flex text-white items-center gap-3">
              <Icons.lockKeyholeOpen />
              <div className="relative w-full">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="密码"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-white text-black pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <Icons.eye size={20} />
                  ) : (
                    <Icons.eyeOff size={20} />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-center mt-12 text-white">
              <label className="flex gap-2">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={() => setRemember(!remember)}
                  className="w-6 h-6"
                />
                <span>记住我</span>
              </label>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-b from-[#e9cf87] to-[#caa452] text-black font-bold mt-6"
            >
              送出
            </Button>
          </form>
        </div>
      )}

      {/* Error Dialog */}
      <ConfirmDialog
        open={errorDialogOpen}
        onClose={() => setErrorDialogOpen(false)}
        status="fail"
        title="错误消息"
        message={errorMessage ?? ""}
        type="ok"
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
        type="ok"
        onConfirm={() => {}}
      />
    </div>
  );
};

export default Login;
