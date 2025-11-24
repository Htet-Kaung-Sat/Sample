export type ResponseData = {
  desks: Desk[];
  games: Game[];
  roles: Role[];
  users: User[];
  logininfos: LoginInfo[];
};
export type Response = {
  success: boolean;
  message: string;
  data: ResponseData;
};
export type Game = {
  id: number;
  name: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
};
export type Desk = {
  id: number;
  name: string;
  game_id: number;
  game: Game;
  baccarat_type: string;
  desk_no: number;
  position: number;
  createdAt: Date;
  updatedAt: Date;
};
export type Role = {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};
export type User = {
  id: number;
  account: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};
export type LoginInfo = {
  id: number;
  user_id: number;
  site: string;
  createdAt: Date;
  updatedAt: Date;
};
