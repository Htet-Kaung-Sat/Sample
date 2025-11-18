import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Icon } from "@iconify/react";

const ConfirmDialog = ({
  open,
  onClose,
  message,
  title,
  status,
}: {
  open: boolean;
  onClose: () => void;
  message: string;
  title: string;
  status: string;
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="
          bg-[#3a332f] text-white border-3 border-[#e3c67d] 
          rounded-xl shadow-xl p-0 max-w-sm overflow-hidden
          [&>button]:hidden
        "
      >
        <DialogHeader className="bg-black/30 py-4 text-center items-center border-b border-[#e3c67d]">
          <DialogTitle className="text-[#e3c67d] text-lg">{title}</DialogTitle>
        </DialogHeader>

        <div className="py-6 text-center justify-center">
          <div className="flex justify-center mb-3">
            {status === "success" ? (
              <Icon icon="mingcute:check-fill" width="60" />
            ) : (
              <Icon icon="maki:cross" width="60" />
            )}
          </div>
          <p className="text-lg">{message}</p>
        </div>

        <DialogFooter className="p-0">
          <Button
            className="w-full bg-gradient-to-b from-[#e9cf87] to-[#caa452] text-black font-bold"
            onClick={onClose}
          >
            确认
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
