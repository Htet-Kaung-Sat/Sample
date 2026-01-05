import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Result } from "@/types";
import { useState } from "react";

interface Props {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  result?: Result | null;
}

export function ChangeDialog({ open, onConfirm, onCancel }: Props) {
  const [moper, setMoper] = useState("");
  const [hand, setHand] = useState("");
  const [monitor, setMonitor] = useState("");
  const [cutter, setCutter] = useState("");
  const [shuffle, setShuffle] = useState("");
  const [color, setColor] = useState("red");

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="w-[350px] text-center p-6 [&>button]:hidden">
        <form onSubmit={onConfirm} className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <label className="flex items-center justify-between">
              <span className="text-lg">摸牌人</span>
              <input
                value={moper}
                onChange={(e) => setMoper(e.target.value)}
                className="ml-4 w-48 border rounded px-3 py-2 text-sm shadow-sm"
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-lg">牌手</span>
              <input
                value={hand}
                onChange={(e) => setHand(e.target.value)}
                className="ml-4 w-48 border rounded px-3 py-2 text-sm shadow-sm"
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-lg">监台</span>
              <input
                value={monitor}
                onChange={(e) => setMonitor(e.target.value)}
                className="ml-4 w-48 border rounded px-3 py-2 text-sm shadow-sm"
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-lg">切牌人</span>
              <input
                value={cutter}
                onChange={(e) => setCutter(e.target.value)}
                className="ml-4 w-48 border rounded px-3 py-2 text-sm shadow-sm"
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-lg">洗牌方式</span>
              <input
                value={shuffle}
                onChange={(e) => setShuffle(e.target.value)}
                className="ml-4 w-48 border rounded px-3 py-2 text-sm shadow-sm"
              />
            </label>

            <div className="flex items-center justify-between">
              <span className="text-lg">牌色</span>

              <div className="ml-4 flex items-center gap-6">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="color"
                    value="red"
                    checked={color === "red"}
                    onChange={() => setColor("red")}
                  />
                  <span className="px-3 py-1 rounded bg-gray-100 text-sm">
                    红牌
                  </span>
                </label>

                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="color"
                    value="blue"
                    checked={color === "blue"}
                    onChange={() => setColor("blue")}
                  />
                  <span className="px-3 py-1 rounded bg-gray-100 text-sm">
                    蓝牌
                  </span>
                </label>
              </div>
            </div>
          </div>
        </form>

        <DialogFooter className="flex justify-end gap-6 mt-6">
          <Button onClick={onConfirm} className="text-xl px-6 py-3">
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
