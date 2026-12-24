export const INSTAGRAM_OAUTH_MESSAGE_TYPE = "instagram-oauth-result";
export const INSTAGRAM_TOKEN_CHANGED_EVENT = "instagram-token-changed";

export type InstagramAccountInfo = {
  id: string;
  username?: string;
  name?: string;
  pageId?: string;
  pageName?: string;
};

export type InstagramTokenResult = {
  accessToken: string;
  tokenType: string;
  expiresIn: number | null;
  obtainedAt: number;
  metaUser?: { id: string; name?: string } | null;
  instagramAccounts?: InstagramAccountInfo[];
};

export type InstagramOAuthMessage =
  | { type: typeof INSTAGRAM_OAUTH_MESSAGE_TYPE; ok: true; token: InstagramTokenResult }
  | { type: typeof INSTAGRAM_OAUTH_MESSAGE_TYPE; ok: false; error: string };
