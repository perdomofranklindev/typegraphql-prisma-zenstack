import { prisma } from "./src/shared/prisma";
import { enhance } from "@zenstackhq/runtime";

const main = async () => {
  const user = await prisma.user.findUnique({
    where: {
      email: "admin@example.com",
    },
    include: {
      roles: { include: { permissions: true } },
    },
  });

  const db = enhance(prisma, { user: user as any });

  console.log(
    await db.post.create({
      data: {
        title: "My first post",
        content: "This is my first post",
        published: true,
        author: {
          connect: {
            email: "admin@example.com",
          },
        },
      },
    })
  );
};

main();
