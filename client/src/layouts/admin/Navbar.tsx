import { updateUser } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import SelectField from "@/components/shared/SelectField";
import { Icons } from "@/components/ui/icons";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { useLoading } from "@/contexts/LoadingContext";
import { cn } from "@/lib/utils";
import { User } from "@/types/User";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const { open: isSidebarOpen } = useSidebar();
  const navigate = useNavigate();
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const { balance, totalBalance } = useLoading();

  const handleLogout = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setSuccessDialogOpen(true);
  };

  const leftClass = isSidebarOpen ? "md:left-[16.5rem]" : "md:left-0";
  const { t, i18n } = useTranslation();
  const toggleLanguage = (value: string) => {
    i18n.changeLanguage(value);
  };

  const location = useLocation();
  const getCurrentScreenName = () => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    const lastSegment = pathSegments[pathSegments.length - 1];
    return lastSegment ? t(lastSegment) : "";
  };
  const isEn = i18n.language === "en";
  const popUpWidth = isEn ? "w-40" : "w-28";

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
          <span className="text-xl font-bold text-[#e3c67d] ml-2">
            {getCurrentScreenName()}
          </span>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right text-white text-sm">
            <span>{t("balance")}</span>
            <span>{balance}</span>
          </div>

          <div className="hidden sm:flex flex-col text-right text-white text-sm">
            <span>{t("total_balance")}</span>
            <span>{totalBalance}</span>
          </div>

          <SelectField
            id="language"
            label=""
            labelSize="text-sm"
            options={[
              { value: "zh", label: "简体中文" },
              { value: "en", label: "English" },
            ]}
            required={true}
            selectWidth="w-full"
            onChange={toggleLanguage}
            value={i18n.language}
            selectClassName="text-black bg-white h-8 text-xs"
          />

          <div className={cn(`relative group ${popUpWidth}`)}>
            <button
              className={cn(
                `flex items-center gap-2 text-white hover:text-[#388a95] p-1 rounded-sm bg-[#29666e] ${popUpWidth}`
              )}
            >
              <Icons.user size={20} />
              <span>{loginUser?.login_account}</span>
            </button>

            <div
              className={cn(
                `absolute top-full right-0 mt-1 ${popUpWidth} bg-[#29666e] shadow opacity-0 invisible`,
                "group-hover:visible group-hover:opacity-100 transition-all duration-200 z-50"
              )}
            >
              <button
                onClick={() => {
                  navigate(`/admin/change_password`);
                }}
                className="w-full px-4 py-2 text-left hover:bg-[#388a95]"
              >
                {t("change_password")}
              </button>
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left hover:bg-[#388a95]"
              >
                {t("sign_out")}
              </button>
            </div>
          </div>
        </div>
      </header>

      <ConfirmDialog
        open={successDialogOpen}
        onClose={async () => {
          if (loginUser?.login_id) {
            await updateUser(Number(loginUser?.login_id), { login_flg: false });
          }
          localStorage.clear();
          i18n.changeLanguage("zh");
          setSuccessDialogOpen(false);
          navigate("/admin/login");
        }}
        message={t("logout_success")}
        status="success"
      />
    </>
  );
};

export default Navbar;
