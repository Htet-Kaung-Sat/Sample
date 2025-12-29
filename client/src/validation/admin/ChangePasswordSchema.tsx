import * as yup from "yup";
import {
  minLengthMsg,
  passwordEqualMsg,
  passwordMatchMsg,
  requiredMsg,
  noSpecialCharacterMsg,
  notSpaceMsg,
  strongPasswordMsg,
} from "../messages/ValidationMessages";

export const ChangePasswordSchema = yup.object({
  account: yup
    .string()
    .required(requiredMsg())
    .matches(/^[a-zA-Z0-9_ ]*$/, noSpecialCharacterMsg())
    .matches(/^\S*$/, notSpaceMsg()),
  name: yup
    .string()
    .required(requiredMsg())
    .matches(/^[a-zA-Z0-9_ ]*$/, noSpecialCharacterMsg()),
  password: yup.string().required(requiredMsg()),
  new_password: yup
    .string()
    .required(requiredMsg())
    .min(6, minLengthMsg(6))
    .notOneOf(
      [yup.ref("password")],
      passwordEqualMsg("cp_new_password", "cp_password")
    )
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
      strongPasswordMsg()
    ),
  confirm_password: yup
    .string()
    .required(requiredMsg())
    .min(6, minLengthMsg(6))
    .oneOf(
      [yup.ref("new_password")],
      passwordMatchMsg("cp_confirm_password", "cp_new_password")
    ),
});
