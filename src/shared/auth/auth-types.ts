import { PrismaClient } from "@prisma/client";
import { User } from "../../../prisma/generated/type-graphql";
import { Request, Response } from "express";

export interface GraphqlRequestParameters {
  req: Request;
  res: Response;
}

export interface GraphqlContext {
  prisma: PrismaClient;
  user: User | null;
}
