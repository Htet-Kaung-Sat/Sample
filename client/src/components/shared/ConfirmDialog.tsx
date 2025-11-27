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
  onConfirm,
  message,
  title,
  status,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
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
        "
      >
        <DialogHeader className="bg-black/30 py-4 text-center items-center border-b border-[#e3c67d]">
          <DialogTitle className="text-[#e3c67d] text-lg">{title}</DialogTitle>
        </DialogHeader>

        <div className="py-6 text-center justify-center">
          <div className="flex justify-center mb-3">
            {status === "success" ? (
              <Icon icon="mingcute:check-fill" width="60" />
            ) : status === "question" ? (
              <Icon
                icon="mdi:help-circle-outline"
                className="w-6 h-6 sm:w-16 sm:h-16 md:w-20 md:h-20"
              />
            ) : status === "fail" ? (
              <Icon icon="maki:cross" width="60" />
            ) : null}
          </div>
          <p className="text-lg">{message}</p>
        </div>

        <DialogFooter className="flex gap-2 p-4">
          <Button
            className="flex-1 bg-gradient-to-b from-[#e9cf87] to-[#caa452] text-black font-bold"
            onClick={onConfirm}
          >
            確認
          </Button>
          <Button
            className="flex-1 bg-red-500 text-   red font-bold"
            onClick={onClose}
          >
            取消
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
