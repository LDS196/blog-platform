import { TCommentatorInfo } from '../types/comment';

export type TCommentOutputDto = {
  id: string;
  content: string;
  commentatorInfo: TCommentatorInfo;
  createdAt: string;
};
