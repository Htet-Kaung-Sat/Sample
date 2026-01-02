import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Description, DialogTitle } from "@radix-ui/react-dialog";
import { useState } from "react";

interface Props {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function EditDialog({ open, onConfirm, onCancel }: Props) {
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="w-[350px] text-center p-6 [&>button]:hidden">
        <DialogTitle />
        <Description />
        <form onSubmit={onConfirm} className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <label className="flex items-center justify-between">
              <span className="text-lg">操作员账号</span>
              <input
                value={account}
                type="number"
                onChange={(e) => setAccount(e.target.value)}
                className="ml-4 w-48 border rounded px-3 py-2 text-sm shadow-sm"
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-lg">密码</span>
              <input
                value={password}
                type="number"
                onChange={(e) => setPassword(e.target.value)}
                className="ml-4 w-48 border rounded px-3 py-2 text-sm shadow-sm"
              />
            </label>
          </div>
        </form>

        <DialogFooter className="flex justify-end gap-6 mt-6">
          <Button
            variant="info"
            onClick={onConfirm}
            className="text-xl px-6 py-3"
          >
            确认
          </Button>

          <Button
            variant="secondary"
            onClick={onCancel}
            className="text-xl px-6 py-3"
          >
            取消
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
