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
  code_type: yup.string().optional(),
  commission: yup.number().nullable().optional(),
  share: yup.number().nullable().optional(),
});
