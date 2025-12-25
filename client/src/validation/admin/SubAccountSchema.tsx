import * as yup from "yup";
import {
  minLengthMsg,
  notSpaceMsg,
  passwordMatchMsg,
  requiredMsg,
} from "../messages/ValidationMessages";

export const SubAccountSchema = yup
  .object({
    is_update: yup.boolean().defined(),

    state: yup.string().required("状态必选"),
    account: yup
      .string()
      .min(4, minLengthMsg("新管理员密码", 4))
      .matches(/^\S*$/, notSpaceMsg("帐号"))
      .required(requiredMsg("管理员帐号")),
    name: yup.string().required(requiredMsg("管理员名称")),
    login_password: yup.string().defined(),
    password: yup.string().defined(),
    confirm_password: yup
      .string()
      .oneOf([yup.ref("password")], passwordMatchMsg("确认密码", "密码")),
    day_limit: yup
      .number()
      .typeError("请输入有效数字")
      .integer("必须是整数")
      .min(1, "最小值为 1")
      .max(90, "最大值为 90")
      .required("可查询天数必填"),
    creator_account: yup.string().defined(),
  })
  .test("passwords-check", "密码验证失败", function (values) {
    const { is_update, login_password, password } = values;

    if (is_update) {
      if (!login_password) {
        return this.createError({
          path: "login_password",
          message: requiredMsg("管理员密码"),
        });
      } else if (login_password.length < 6) {
        return this.createError({
          path: "login_password",
          message: minLengthMsg("管理员密码", 6),
        });
      }
    } else {
      if (!password) {
        return this.createError({
          path: "password",
          message: requiredMsg("密码"),
        });
      } else if (password.length < 6) {
        return this.createError({
          path: "password",
          message: minLengthMsg("密码", 6),
        });
      }
    }
    return true;
  });
