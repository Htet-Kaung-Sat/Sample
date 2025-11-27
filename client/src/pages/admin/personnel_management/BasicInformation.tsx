import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const BasicInformation = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [status, setStatus] = useState("");
  const [title, setTitle] = useState("");
  const [dialogMessage, setDialogMessage] = useState("");

  const handleConfirmUnlock = () => {
    setDialogMessage("是否解锁下级所有用户与代理");
    setTitle("解锁");
    setStatus("question");
    setOpenDialog(true);
  };
  const handleConfirmLock = () => {
    setDialogMessage("是否锁定下级所有用户与代理");
    setTitle("锁定");
    setStatus("question");
    setOpenDialog(true);
  };

  return (
    <div>
      <div className="flex justify-start mt-2 gap-2">
        <Button
          variant="info"
          className="bg-blue-400 sm:px-4 sm:py-2"
          onClick={handleConfirmUnlock}
        >
          锁定
        </Button>

        <Button
          variant="info"
          className="bg-blue-400 sm:px-4 sm:py-2"
          onClick={handleConfirmUnlock}
        >
          解锁
        </Button>
      </div>

      <div className="mt-4 mx-3">
        <fieldset>
          <form className="space-y-4 w-full sm:w-2/3 md:w-1/2 lg:w-1/3">
            <InputField
              id="accountNumber"
              label="帐号"
              type="text"
              required={false}
              defaultValue="jk66662"
              readOnly
              horizontal
              labelSize="text-lg"
            />
            <InputField
              id="remainAmount"
              label="暱称"
              type="text"
              required={false}
              readOnly
              horizontal
              labelSize="text-lg"
            />
            <InputField
              id="washCodeRatio"
              label="馀额"
              type="text"
              required={false}
              defaultValue="5061"
              readOnly
              horizontal
              labelSize="text-lg"
            />
            <InputField
              id="nickname"
              label="洗码比"
              type="text"
              required={false}
              defaultValue="0.9%"
              readOnly
              horizontal
              labelSize="text-lg"
            />
            <InputField
              id="accountFor"
              label="占成"
              type="text"
              required={false}
              defaultValue="10%"
              readOnly
              horizontal
              labelSize="text-lg"
            />
          </form>
        </fieldset>
      </div>
      <ConfirmDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onConfirm={() => {
          console.log("Confirmed unlock action");
          setOpenDialog(false);
        }}
        title={title}
        message={dialogMessage}
        status={status}
      />
    </div>
  );
};

export default BasicInformation;
