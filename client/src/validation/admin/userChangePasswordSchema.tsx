import * as yup from "yup";
import {
  minLengthMsg,
  passwordMatchMsg,
  requiredMsg,
} from "../messages/ValidationMessages";

export const UserChangePasswordSchema = yup.object({
  account: yup.string().required(requiredMsg("帐户")),
  new_password: yup
    .string()
    .required(requiredMsg("新密码"))
    .min(6, minLengthMsg("新密码", 8)),
  confirm_password: yup
    .string()
    .required(requiredMsg("确认密码"))
    .min(6, minLengthMsg("确认密码", 6))
    .oneOf([yup.ref("new_password")], passwordMatchMsg("确认密码", "新密码")),
});
