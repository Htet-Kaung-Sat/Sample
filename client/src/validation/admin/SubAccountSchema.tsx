import * as yup from "yup";
import {
  minLengthMsg,
  notSpaceMsg,
  passwordMatchMsg,
  requiredMsg,
  noSpecialCharacterMsg,
  integerMsg,
  typeErrorMsg,
  maxValueMsg,
  minValueMsg,
  strongPasswordMsg,
} from "../messages/ValidationMessages";

export const SubAccountSchema = yup
  .object({
    is_update: yup.boolean().defined(),

    state: yup.string().required("状态必选"),
    account: yup
      .string()
      .min(4, minLengthMsg(4))
      .matches(/^\S*$/, notSpaceMsg())
      .required(requiredMsg())
      .matches(/^[a-zA-Z0-9_ ]*$/, noSpecialCharacterMsg()),
    name: yup
      .string()
      .required(requiredMsg())
      .matches(/^[a-zA-Z0-9_ ]*$/, noSpecialCharacterMsg())
      .matches(/^\S*$/, notSpaceMsg()),
    login_password: yup.string().defined(),
    password: yup
      .string()
      .defined()
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
        strongPasswordMsg()
      ),
    confirm_password: yup
      .string()
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
        strongPasswordMsg()
      )
      .oneOf(
        [yup.ref("password")],
        passwordMatchMsg("saf_confirm_password", "saf_password")
      ),
    day_limit: yup
      .number()
      .typeError(typeErrorMsg("saf_day", "number"))
      .integer(integerMsg())
      .min(1, minValueMsg(1))
      .max(90, maxValueMsg(90))
      .required(requiredMsg()),
    creator_account: yup.string().defined(),
  })
  .test("passwords-check", "密码验证失败", function (values) {
    const { is_update, login_password, password } = values;

    if (is_update) {
      if (!login_password) {
        return this.createError({
          path: "login_password",
          message: requiredMsg(),
        });
      } else if (login_password.length < 6) {
        return this.createError({
          path: "login_password",
          message: minLengthMsg(6),
        });
      }
    } else {
      if (!password) {
        return this.createError({
          path: "password",
          message: requiredMsg(),
        });
      } else if (password.length < 6) {
        return this.createError({
          path: "password",
          message: minLengthMsg(6),
        });
      }
    }
    return true;
  });
