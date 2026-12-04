export type TCommentatorInfo = {
  userId: string;
  userLogin: string;
};

export type TComment = {
  content: string;
  postId: string;
  commentatorInfo: TCommentatorInfo;
  createdAt: string;
};
