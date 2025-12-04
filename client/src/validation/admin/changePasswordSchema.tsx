import * as yup from "yup";
import { passwordMatchMsg, requiredMsg } from "../messages/validationMessages";

export const changePasswordSchema = yup.object({
  account: yup.string().required(requiredMsg("帐户")),
  name: yup.string().required(requiredMsg("名称")),
  password: yup.string().required(requiredMsg("管理员密码")),
  new_password: yup.string().required(requiredMsg("新密码")),
  confirm_password: yup
    .string()
    .required("确认密码")
    .oneOf([yup.ref("new_password")], passwordMatchMsg("确认密码", "新密码")),
});
