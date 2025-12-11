import * as yup from "yup";
import {
  minLengthMsg,
  passwordEqualMsg,
  passwordMatchMsg,
  requiredMsg,
  strongPasswordMsg,
} from "../messages/validationMessages";

export const ChangePasswordSchema = yup.object({
  account: yup.string().required(requiredMsg("管理员帐号")),
  name: yup.string().required(requiredMsg("管理员名称")),
  password: yup.string().required(requiredMsg("管理员密码")),
  new_password: yup
    .string()
    .required(requiredMsg("新管理员密码"))
    .min(8, minLengthMsg("新管理员密码", 8))
    .notOneOf(
      [yup.ref("password")],
      passwordEqualMsg("新管理员密码", "管理员密码")
    )
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      strongPasswordMsg
    ),
  confirm_password: yup
    .string()
    .required("次确认密码")
    .min(8, minLengthMsg("次确认密码", 8))
    .oneOf(
      [yup.ref("new_password")],
      passwordMatchMsg("次确认密码", "新管理员密码")
    )
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      strongPasswordMsg
    ),
});
