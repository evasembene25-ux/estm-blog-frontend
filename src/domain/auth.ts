export type LoginRequest = {
  email: string;
  password: string;
};

export type TokenRead = {
  access_token: string;
  expires_in: number;
  token_type?: string;
};

export type MemberRole = "member" | "student" | "super_admin";

export type MemberProfile = {
  id: number;
  email: string;
  display_name: string;
  role: MemberRole;
};
