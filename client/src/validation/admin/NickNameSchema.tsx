import * as yup from "yup";
import { requiredMsg } from "../messages/ValidationMessages";

export const NickNameSchema = yup.object({
  nick_name: yup.string().required(requiredMsg("昵称")),
});
