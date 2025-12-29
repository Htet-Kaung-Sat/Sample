import * as yup from "yup";
import {
  requiredMsg,
  noSpecialCharacterMsg,
  notSpaceMsg,
} from "../messages/ValidationMessages";

export const ModifyStatusSchema = yup.object({
  account: yup
    .string()
    .required(requiredMsg())
    .matches(/^[a-zA-Z0-9_ ]*$/, noSpecialCharacterMsg())
    .matches(/^\S*$/, notSpaceMsg()),
  state: yup.string().required(requiredMsg()),
  locking: yup.string().required(requiredMsg()),
});
