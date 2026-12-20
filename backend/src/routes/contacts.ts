/** Discover contacts by address-book number or exact email without storing the address book. */
import { Router } from "express";
import { createHash } from "node:crypto";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import type { AuthRequest } from "../lib/auth.js";
import { asyncRoute, HttpError, param, parse } from "../lib/http.js";
import { lockWorkspace, publicUserSelect, formatUser } from "../lib/access.js";
import { createAuthenticatedLimiter } from "../lib/rateLimits.js";
import { channelSelect, formatChannels } from "./channels.js";
import { sendProfilePhoto } from "../lib/profilePhoto.js";

export const contactsRouter = Router();
const visibleProfile = (userId: string) => ({
  OR: [
    { id: userId },
    { memberships: { some: { workspace: { members: { some: { userId } } } } } },
  ],
});
contactsRouter.get(
  "/profiles",
  asyncRoute(async (req: AuthRequest, res) => {
    const ids = parse(
      z
        .string()
        .max(6500)
        .transform((value) => value.split(","))
        .pipe(z.array(z.string().min(1).max(128)).max(50)),
      req.query.ids,
    );
    const users = await prisma.user.findMany({
      where: { AND: [{ id: { in: ids } }, visibleProfile(req.auth!.userId)] },
      select: publicUserSelect,
    });
    res.json({ data: users.map(formatUser) });
  }),
);
contactsRouter.get(
  "/profiles/:id/photo",
  asyncRoute(async (req: AuthRequest, res) => {
    await sendProfilePhoto(
      param(req, "id"),
      res,
      visibleProfile(req.auth!.userId),
    );
  }),
);
contactsRouter.post(
  "/lookup-email",
  createAuthenticatedLimiter({ limit: 20 }),
  asyncRoute(async (req: AuthRequest, res) => {
    const { email } = parse(
      z
        .object({ email: z.string().trim().max(254).email().toLowerCase() })
        .strict(),
      req.body,
    );
    // An exact indexed lookup avoids exposing a directory of sign-in addresses.
    // Only provisioned Firebase accounts are discoverable; private fields stay out of the DTO.
    const account = await prisma.account.findFirst({
      where: {
        email,
        firebaseUid: { not: null },
        userId: { not: req.auth!.userId },
      },
      select: { user: { select: publicUserSelect } },
    });
    res.json({ data: account ? [formatUser(account.user)] : [] });
  }),
);
contactsRouter.post(
  "/match",
  createAuthenticatedLimiter({ limit: 12 }),
  asyncRoute(async (req: AuthRequest, res) => {
    const { numbers } = parse(
      z
        .object({
          numbers: z.array(z.string().regex(/^\+[1-9]\d{6,14}$/)).max(500),
        })
        .strict(),
      req.body,
    );
    if (!numbers.length) {
      res.json({ data: [] });
      return;
    }
    const uniqueNumbers = await prisma.user.groupBy({
      by: ["phoneNumber"],
      where: {
        phoneNumber: { in: [...new Set(numbers)] },
        account: { isNot: null },
      },
      having: { phoneNumber: { _count: { equals: 1 } } },
    });
    const matches = await prisma.user.findMany({
      where: {
        id: { not: req.auth!.userId },
        phoneNumber: {
          in: uniqueNumbers.flatMap((entry) =>
            entry.phoneNumber ? [entry.phoneNumber] : [],
          ),
        },
        account: { isNot: null },
      },
      select: { ...publicUserSelect, phoneNumber: true },
      take: 500,
    });
    // A self-entered number is not proof of identity. Ambiguous numbers never match a contact.
    res.json({
      data: matches.map(formatUser),
    });
  }),
);

contactsRouter.post(
  "/direct",
  createAuthenticatedLimiter({ limit: 20 }),
  asyncRoute(async (req: AuthRequest, res) => {
    const { userId } = parse(
      z.object({ userId: z.string().min(1).max(128) }).strict(),
      req.body,
    );
    if (userId === req.auth!.userId)
      throw new HttpError(400, "Choose another person");
    const key = createHash("sha256")
      .update(
        JSON.stringify(["contacts", ...[req.auth!.userId, userId].sort()]),
      )
      .digest("hex");
    const workspaceId = "pair_space_" + key;
    const data = await prisma.$transaction(async (tx) => {
      await lockWorkspace(tx, workspaceId);
      const target = await tx.user.findFirst({
        where: { id: userId, account: { isNot: null } },
        select: { id: true },
      });
      if (!target) throw new HttpError(404, "This contact is unavailable");
      await tx.workspace.upsert({
        where: { id: workspaceId },
        update: {},
        create: {
          id: workspaceId,
          name: "Direct conversation",
          members: {
            create: [req.auth!.userId, userId].map((id) => ({
              userId: id,
              role: "member",
            })),
          },
        },
      });
      await tx.workspaceMember.createMany({
        data: [req.auth!.userId, userId].map((id) => ({
          workspaceId,
          userId: id,
          role: "member",
        })),
        skipDuplicates: true,
      });
      const channel = await tx.channel.upsert({
        where: { directKey: key },
        update: {},
        create: {
          workspaceId,
          name: "dm-" + key,
          directKey: key,
          isPrivate: true,
          members: {
            create: [req.auth!.userId, userId].map((id) => ({ userId: id })),
          },
        },
        select: channelSelect,
      });
      return (await formatChannels([channel], req, tx))[0];
    });
    res.json({ data });
  }),
);
