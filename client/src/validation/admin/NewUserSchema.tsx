import * as yup from "yup";
import {
  passwordMatchMsg,
  requiredMsg,
  strongPasswordMsg,
} from "../messages/validationMessages";

export const NewUserSchema = yup.object({
  creator_account: yup.string().required(requiredMsg("上级代理")),
  account: yup.string().required(requiredMsg("帐号")),
  name: yup.string().required(requiredMsg("真实姓名")),
  password: yup
    .string()
    .required(requiredMsg("密码"))
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      strongPasswordMsg
    ),
  password_confirmation: yup
    .string()
    .required(requiredMsg("密码确认"))
    .oneOf([yup.ref("password")], passwordMatchMsg("密码", "密码确认")),
  role_id: yup.string().required(requiredMsg("身分")),
  code_type: yup.string().required(),
  commission: yup.number().required(),
  upper_lower_type: yup
    .string()
    .nullable()
    .notRequired()
    .when("role_id", {
      is: (role_id: string) => role_id !== "member",
      then: (schema) => schema.required("请选择上下分类型"),
    }),
  share: yup
    .number()
    .nullable()
    .notRequired()
    .when(["role_id", "upper_lower_type"], {
      is: (role_id: string, upper_lower_type: string) =>
        role_id !== "member" && upper_lower_type === "1",
      then: (schema) => schema.required("请输入占成"),
    }),
});
