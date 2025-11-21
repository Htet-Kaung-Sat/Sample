export type ResponseData = {
  desks: Desk[];
  games: Game[];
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
  createdAt: Date;
  updatedAt: Date;
};
