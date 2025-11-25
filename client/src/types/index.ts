export type ResponseData = {
  desk: Desk;
  desks: Desk[];
  games: Game[];
  roles: Role[];
  users: User[];
  logininfos: LoginInfo[];
  sessionCount: number;
  lastRound: GameRound;
  results: Result[];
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

export type GameRound = {
  id: number;
  session_id: number;
  round_no: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Result = {
  id?: number;
  key: string;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
};
