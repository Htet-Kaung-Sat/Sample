import * as yup from "yup";
import {
  maxValueMsg,
  minLengthMsg,
  minValueMsg,
  notSpaceMsg,
  passwordMatchMsg,
  requiredMsg,
  noSpecialCharacterMsg,
  strongPasswordMsg,
} from "../messages/ValidationMessages";

export const NewUserSchema = yup.object({
  creator_account: yup.string().required(requiredMsg()),
  account: yup
    .string()
    .min(4, minLengthMsg(4))
    .matches(/^\S*$/, notSpaceMsg())
    .required(requiredMsg())
    .matches(/^[a-zA-Z0-9_ ]*$/, noSpecialCharacterMsg()),
  name: yup
    .string()
    .required(requiredMsg())
    .matches(/^[a-zA-Z0-9_ ]*$/, noSpecialCharacterMsg()),
  password: yup
    .string()
    .required(requiredMsg())
    .min(6, minLengthMsg(6))
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
      strongPasswordMsg()
    ),
  password_confirmation: yup
    .string()
    .required(requiredMsg())
    .oneOf(
      [yup.ref("password")],
      passwordMatchMsg("nu_confirm_password", "nu_password")
    )
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
      strongPasswordMsg()
    ),
  role_id: yup.string().required(requiredMsg()),
  bonus_type: yup.string().required(),
  bonus_rate: yup
    .number()
    .transform((value, originalValue) => (originalValue === "" ? null : value))
    .moreThan(0, minValueMsg(1))
    .max(0.9, maxValueMsg(0.9))
    .test("format", "格式不正确(例如:0.1 或 0.15)", (value) => {
      return /^\d+(\.\d{1,2})?$/.test(String(value));
    })
    .required(requiredMsg()),
  share_type: yup.boolean().nullable(),
  share_rate: yup
    .number()
    .transform((value, originalValue) => (originalValue === "" ? null : value))
    .nullable()
    .min(10, minValueMsg(10))
    .when(["role_id", "share_type"], {
      is: (role_id: string, share_type: boolean) =>
        role_id === "agent" && share_type === true,
      then: (schema) => schema.required(requiredMsg()),
      otherwise: (schema) => schema.notRequired(),
    }),
});
