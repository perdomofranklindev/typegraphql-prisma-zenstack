import { AuthChecker } from "type-graphql";
import { GraphqlContext, GraphqlRequestParameters } from "./auth-types";
import { enhance } from "@zenstackhq/runtime";
import { prisma } from "../prisma";

export const authChecker: AuthChecker<GraphqlContext> = (
  { context },
  roles
) => {
  if (!context.user) return false;
  if (roles.length === 0) return true;

  return roles.some((role) =>
    context.user?.roles?.some((r: any) => r.name === role)
  );
};

const getUser = async () => {
  const user = await prisma.user.findUnique({
    where: {
      email: "admin@example.com", // <-- Change here between admin@example.com and guest@example.com to test different roles.
    },
    include: {
      roles: { include: { permissions: true } },
    },
  });
  return user;
};

export const getContext = async (
  params: GraphqlRequestParameters
): Promise<GraphqlContext> => {
  // Once the logged user is identified we improve the prisma instance with their permissions with zenstack
  const user = await getUser();
  console.log("user found!: ", user);
  const db = enhance(prisma, { user: user as any });

  return { prisma: db, user };
};
