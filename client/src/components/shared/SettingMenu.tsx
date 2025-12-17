import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSocket } from "@/lib/socket";
import { Icon } from "@iconify/react";

interface SettingMenuProps {
  redirectTo?: string; // optional
}

export const SettingMenu: React.FC<SettingMenuProps> = ({
  redirectTo = "/operator/login",
}) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const socket = getSocket();

  const handleLogout = () => {
    localStorage.clear();
    socket.disconnect();
    navigate(redirectTo);
  };

  useEffect(() => {
    const close = () => setOpen(false);
    if (open) window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [open]);

  return (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
      >
        <Icon
          icon="solar:settings-bold"
          width="32"
          className="text-[#d29b24]"
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-10 w-40 bg-white text-black rounded shadow-lg z-50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100"
          >
            <Icon
              icon="material-symbols:exit-to-app-rounded"
              width="32"
              className="text-[#d29b24]"
            />
            <span className="text-sm text-[#d29b24]">Logout</span>
          </button>
        </div>
      )}
    </>
  );
};
