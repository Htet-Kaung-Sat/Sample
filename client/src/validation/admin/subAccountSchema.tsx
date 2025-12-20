import * as yup from "yup";
import {
  minLengthMsg,
  requiredMsg,
  strongPasswordMsg,
} from "../messages/validationMessages";

export const subAccountSchema = yup
  .object({
    isUpdate: yup.boolean().defined(),

    state: yup.string().required("状态必选"),
    account: yup
      .string()
      .min(4, minLengthMsg("新管理员密码", 4))
      .required(requiredMsg("管理员帐号")),
    name: yup.string().required(requiredMsg("管理员名称")),
    password: yup
      .string()
      .defined()
      .when("isUpdate", {
        is: false,
        then: (schema) =>
          schema
            .required(requiredMsg("新管理员密码"))
            .min(8, minLengthMsg("新管理员密码", 8))
            .matches(
              /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
              strongPasswordMsg
            ),
        otherwise: (schema) => schema.notRequired(),
      }),

    newPassword: yup.string().defined(),
    oldPassword: yup.string().defined(),
    confirmPassword: yup.string().defined(),

    days_limit: yup
      .number()
      .typeError("请输入有效数字")
      .integer("必须是整数")
      .min(1, "最小值为 1")
      .max(90, "最大值为 90")
      .required("可查询天数必填"),

    creator_account: yup.string().defined(),
  })
  .test("passwords-check", "密码验证失败", function (values) {
    const { isUpdate, password, newPassword, confirmPassword } = values;

    // Create user
    if (!isUpdate) {
      if (!password)
        return this.createError({ path: "password", message: "请输入密码" });
      if (!confirmPassword)
        return this.createError({
          path: "confirmPassword",
          message: "请确认密码",
        });
      if (password !== confirmPassword)
        return this.createError({
          path: "confirmPassword",
          message: "确认密码必须匹配密码",
        });
    }

    // Update user
    if (isUpdate) {
      if (newPassword || confirmPassword) {
        if (!newPassword) {
          return this.createError({
            path: "newPassword",
            message: "请输入新密码",
          });
        }

        if (newPassword.length < 8) {
          return this.createError({
            path: "newPassword",
            message: minLengthMsg("新密码", 8),
          });
        }

        if (
          !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(newPassword)
        ) {
          return this.createError({
            path: "newPassword",
            message: strongPasswordMsg,
          });
        }

        if (!confirmPassword) {
          return this.createError({
            path: "confirmPassword",
            message: "请确认密码",
          });
        }

        if (newPassword !== confirmPassword) {
          return this.createError({
            path: "confirmPassword",
            message: "确认密码必须匹配密码",
          });
        }
      }
    }

    return true;
  });
