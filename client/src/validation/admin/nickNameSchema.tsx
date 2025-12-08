import * as yup from "yup";
import { requiredMsg } from "../messages/validationMessages";

export const nickName = yup.object({
  nick_name: yup.string().required(requiredMsg("昵称")),
});
