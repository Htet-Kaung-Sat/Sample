import * as yup from "yup";
import {
  requiredMsg,
  minLengthMsg,
  passwordEqualMsg,
  passwordMatchMsg,
  strongPasswordMsg,
} from "../messages/ValidationMessages";

export const UpdateUserSchema = yup.object({
  account: yup.string().label("cp_account").required(requiredMsg()),
  name: yup.string().label("cp_name").required(requiredMsg()),
  password: yup.string().label("cp_password").required(requiredMsg()),
  new_password: yup
    .string()
    .label("cp_new_password")
    .required(requiredMsg())
    .min(6, minLengthMsg(6))
    .notOneOf(
      [yup.ref("password")],
      passwordEqualMsg("cp_password", "cp_new_password")
    )
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
      strongPasswordMsg()
    ),
  confirm_password: yup
    .string()
    .label("cp_confirm_password")
    .required(requiredMsg())
    .oneOf(
      [yup.ref("new_password")],
      passwordMatchMsg("cp_confirm_password", "cp_password")
    ),
  state: yup.string().label("saf_state").required(requiredMsg()),
  locking: yup.string().label("cp_locking").required(requiredMsg()),
});
