import * as yup from "yup";
import {
  requiredMsg,
  noSpecialCharacterMsg,
  notSpaceMsg,
} from "../messages/ValidationMessages";

export const NickNameSchema = yup.object({
  name: yup
    .string()
    .required(requiredMsg())
    .matches(/^[a-zA-Z0-9_ ]*$/, noSpecialCharacterMsg())
    .matches(/^\S*$/, notSpaceMsg()),
});
