import * as yup from "yup";
import {
  minLengthMsg,
  passwordEqualMsg,
  passwordMatchMsg,
  requiredMsg,
} from "../messages/ValidationMessages";

export const UpdateUserSchema = yup.object({
  account: yup.string().required(requiredMsg("管理员帐号")),
  name: yup.string().required(requiredMsg("管理员名称")),
  password: yup.string().required(requiredMsg("管理员密码")),
  new_password: yup
    .string()
    .required(requiredMsg("新管理员密码"))
    .min(6, minLengthMsg("新管理员密码", 6))
    .notOneOf(
      [yup.ref("password")],
      passwordEqualMsg("新管理员密码", "管理员密码")
    ),
  confirm_password: yup
    .string()
    .required(requiredMsg("再次确认密码"))
    .min(6, minLengthMsg("再次确认密码", 6))
    .oneOf(
      [yup.ref("new_password")],
      passwordMatchMsg("再次确认密码", "新管理员密码")
    ),
  state: yup.string().required(requiredMsg("帐号状态")),
  status: yup.string().required(requiredMsg("帐号在线状态")),
});
