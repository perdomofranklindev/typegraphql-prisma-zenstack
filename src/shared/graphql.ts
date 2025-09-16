import { NonEmptyArray } from "type-graphql";
import {
  UserCrudResolver,
  PostCrudResolver,
  RoleCrudResolver,
  PermissionCrudResolver,
} from "../../prisma/generated/type-graphql";

// Export resolvers array - add your resolvers here
export const resolvers: NonEmptyArray<Function> = [
  UserCrudResolver,
  PostCrudResolver,
  RoleCrudResolver,
  PermissionCrudResolver,
];
