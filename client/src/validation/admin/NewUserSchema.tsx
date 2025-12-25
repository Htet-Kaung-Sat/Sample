import * as yup from "yup";
import {
  maxValueMsg,
  minLengthMsg,
  minValueMsg,
  notSpaceMsg,
  passwordMatchMsg,
  requiredMsg,
} from "../messages/ValidationMessages";

export const NewUserSchema = yup.object({
  creator_account: yup.string().required(requiredMsg("上级代理")),
  account: yup
    .string()
    .min(4, minLengthMsg("帐号", 4))
    .matches(/^\S*$/, notSpaceMsg("帐号"))
    .required(requiredMsg("帐号")),
  name: yup.string().required(requiredMsg("真实姓名")),
  password: yup
    .string()
    .required(requiredMsg("密码"))
    .min(6, minLengthMsg("密码", 6)),
  password_confirmation: yup
    .string()
    .required(requiredMsg("密码确认"))
    .oneOf([yup.ref("password")], passwordMatchMsg("密码", "密码确认")),
  role_id: yup.string().required(requiredMsg("身分")),
  bonus_type: yup.string().required(),
  bonus_rate: yup
    .number()
    .transform((value, originalValue) => (originalValue === "" ? null : value))
    .moreThan(0, "必须大于 0")
    .max(0.9, maxValueMsg("洗码值", 0.9))
    .test("format", "格式不正确(例如:0.1 或 0.15)", (value) => {
      return /^\d+(\.\d{1,2})?$/.test(String(value));
    })
    .required(requiredMsg("洗码值")),
  share_type: yup.boolean().nullable(),
  share_rate: yup
    .number()
    .transform((value, originalValue) => (originalValue === "" ? null : value))
    .nullable()
    .min(10, minValueMsg("占成", 10))
    .when(["role_id", "share_type"], {
      is: (role_id: string, share_type: boolean) =>
        role_id === "agent" && share_type === true,
      then: (schema) => schema.required(requiredMsg("占成")),
      otherwise: (schema) => schema.notRequired(),
    }),
});
