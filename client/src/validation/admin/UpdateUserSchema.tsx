import * as yup from "yup";
import {
  requiredMsg,
  minLengthMsg,
  passwordEqualMsg,
  passwordMatchMsg,
} from "../messages/ValidationMessages";

export const UpdateUserSchema = yup.object({
  account: yup.string().label("iu_account").required(requiredMsg()),
  name: yup.string().label("iu_name").required(requiredMsg()),
  password: yup.string().label("iu_password").required(requiredMsg()),
  new_password: yup
    .string()
    .label("iu_new_password")
    .required(requiredMsg())
    .min(6, minLengthMsg(6))
    .notOneOf(
      [yup.ref("password")],
      passwordEqualMsg("iu_password", "iu_new_password")
    ),
  confirm_password: yup
    .string()
    .label("iu_confirm_password")
    .required(requiredMsg())
    .oneOf(
      [yup.ref("new_password")],
      passwordMatchMsg("iu_confirm_password", "iu_password")
    ),
  state: yup.string().label("saf_state").required(requiredMsg()),
  locking: yup.string().label("iu_locking").required(requiredMsg()),
});
