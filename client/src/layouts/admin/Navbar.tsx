import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { Icons } from "@/components/ui/icons";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const { open: isSidebarOpen } = useSidebar();
  const navigate = useNavigate();
  const userName = localStorage.getItem("userName");
  const handleLogout = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setSuccessDialogOpen(true);
  };

  const leftClass = isSidebarOpen ? "md:left-[16rem]" : "md:left-0";

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-40 bg-[#332d2b] text-white flex items-center gap-4 px-4",
          leftClass,
          "h-16 border-b-4 border-b-[#ae854d]"
        )}
      >
        <div className="flex items-center gap-2">
          <SidebarTrigger />
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right text-white text-sm">
            <span>余额</span>
            <span>5061</span>
          </div>

          <div className="hidden sm:flex flex-col text-right text-white text-sm">
            <span>总余额</span>
            <span>5593</span>
          </div>

          <select className="bg-white text-black text-sm px-2 py-1 rounded">
            <option>English</option>
            <option>繁體中文</option>
            <option>简体中文</option>
          </select>

          <div className="relative group">
            <button className="flex items-center gap-2 text-white hover:text-[#388a95] p-1 rounded-sm bg-[#29666e]">
              <Icons.user size={20} />
              <span>{userName}</span>
            </button>

            <div
              className={cn(
                "absolute top-full right-0 mt-1 w-32 bg-[#29666e] shadow opacity-0 invisible",
                "group-hover:visible group-hover:opacity-100 transition-all duration-200 z-50"
              )}
            >
              <button className="w-full px-4 py-2 text-left hover:bg-[#388a95]">
                修改密码
              </button>
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left hover:bg-[#388a95]"
              >
                登出
              </button>
            </div>
          </div>
        </div>
      </header>

      <ConfirmDialog
        open={successDialogOpen}
        onClose={() => {
          setSuccessDialogOpen(false);
        }}
        onConfirm={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("userName");
          setSuccessDialogOpen(false);
          navigate("/admin/login");
        }}
        title="确认消息"
        message="确定要登出吗？"
        status="question"
        type="confirm"
      />
    </>
  );
};

export default Navbar;
