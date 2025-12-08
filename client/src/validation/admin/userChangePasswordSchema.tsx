import * as yup from "yup";
import {
  minLengthMsg,
  passwordMatchMsg,
  requiredMsg,
  strongPasswordMsg,
} from "../messages/validationMessages";

export const userChangePasswordSchema = yup.object({
  account: yup.string().required(requiredMsg("帐户")),
  new_password: yup
    .string()
    .required(requiredMsg("新密码"))
    .min(8, minLengthMsg("新密码", 8))
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      strongPasswordMsg
    ),
  confirm_password: yup
    .string()
    .required("确认密码")
    .min(8, minLengthMsg("确认密码", 8))
    .oneOf([yup.ref("new_password")], passwordMatchMsg("确认密码", "新密码"))
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      strongPasswordMsg
    ),
});
