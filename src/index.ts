import "reflect-metadata";
import { authChecker, getContext } from "./shared/auth/authChecker";
import { resolvers } from "./shared/graphql";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { buildSchema } from "type-graphql";
import { useServer } from "graphql-ws/lib/use/ws";
import { WebSocketServer } from "ws";
import { prisma } from "./shared/prisma";
import express from "express";
import http from "http";

async function main() {
  const app = express();
  const httpServer = http.createServer(app);

  const schema = await buildSchema({
    resolvers,
    authChecker,
    emitSchemaFile: true,
  });

  const wsServer = new WebSocketServer({
    server: httpServer,
    path: "/graphql",
  });

  const serverCleanup = useServer({ schema }, wsServer);

  const server = new ApolloServer({
    introspection: true,
    schema,
    csrfPrevention: false,
    cache: "bounded",
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose();
            },
          };
        },
      },
    ],
  });

  await server.start();

  app.use(
    "/graphql",
    express.json(),
    expressMiddleware(server, {
      context: getContext,
    })
  );

  app.listen(4000, () => {
    console.log("Server started on http://localhost:4000/graphql");
  });
}

main()
  .catch((e) => {
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
