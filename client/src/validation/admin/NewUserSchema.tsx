import * as yup from "yup";
import { requiredMsg } from "../messages/validationMessages";
export const NewUserSchema = yup.object({
  account: yup.string().required(requiredMsg("上级代理")),
});
