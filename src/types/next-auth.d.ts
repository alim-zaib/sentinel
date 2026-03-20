import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string | null;
      email: string;
      image: string | null;
      investmentStyle: string | null;
      experienceLevel: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    investmentStyle: string | null;
    experienceLevel: string;
  }
}
