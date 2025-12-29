import * as yup from "yup";
import {
  minLengthMsg,
  passwordMatchMsg,
  requiredMsg,
  strongPasswordMsg,
} from "../messages/ValidationMessages";

export const UserChangePasswordSchema = yup.object({
  account: yup.string().required(requiredMsg()),
  password: yup
    .string()
    .required(requiredMsg())
    .min(6, minLengthMsg(6))
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
      strongPasswordMsg()
    ),
  confirm_password: yup
    .string()
    .min(6, minLengthMsg(6))
    .oneOf(
      [yup.ref("password")],
      passwordMatchMsg("ucp_confirm_password", "ucp_password")
    ),
});
