import { randomUUID } from "node:crypto";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import type { Prisma } from "../../generated/prisma/client.js";
import { authMiddleware } from "../../shared/middleware/auth.js";
import withPrisma from "../../shared/prisma/index.js";
import {
	getBucket,
	minioClient,
	publicAssetUrl,
} from "../../shared/utils/minio.js";
import {
	error,
	success,
	validationError,
} from "../../shared/utils/response.js";
import type { HonoContext } from "../../types/index.js";
import { updateUserSchema } from "./schema.js";
import { selectUser } from "./select-user.js";

const createUserUpdateInput = (
	data: ReturnType<typeof updateUserSchema.parse>,
): Prisma.UserUpdateInput => {
	const updateData: Prisma.UserUpdateInput = {};
	if (data.name !== undefined) updateData.name = data.name;
	if (data.email !== undefined) updateData.email = data.email || null;
	if (data.address !== undefined) updateData.address = data.address;
	if (data.avatar !== undefined) updateData.avatar = data.avatar;
	if (data.bio !== undefined) updateData.bio = data.bio;
	if (data.isTimingTask !== undefined)
		updateData.isTimingTask = data.isTimingTask;
	if (data.timingTaskTime !== undefined) {
		updateData.timingTaskTime = data.timingTaskTime || "";
	}
	return updateData;
};

export function avatarExtension(bytes: Buffer, type: string) {
	if (
		type === "image/png" &&
		bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))
	)
		return "png";
	if (
		type === "image/jpeg" &&
		bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))
	)
		return "jpg";
	if (
		type === "image/webp" &&
		bytes.toString("ascii", 0, 4) === "RIFF" &&
		bytes.toString("ascii", 8, 12) === "WEBP"
	)
		return "webp";
	return null;
}
export const createUserProfileRouter = () => {
	const router = new Hono<HonoContext>();

	router.post("/upload-avatar", authMiddleware, async (c) => {
		const body = await c.req.parseBody().catch(() => {
			throw new HTTPException(400);
		});
		const file = body.file;
		if (!(file instanceof File))
			return c.json(error(null, "file not found", 400), 400);
		if (file.size > 1024 * 1024 * 5) {
			return c.json(error(null, "file size cannot exceed 5MB", 413), 413);
		}

		const bucket = getBucket();

		const buffer = Buffer.from(await file.arrayBuffer());
		const extension = avatarExtension(buffer, file.type);
		if (!extension)
			return c.json(error(null, "Expected PNG, JPEG or WebP", 415), 415);
		const fileName = `avatars/${randomUUID()}.${extension}`;
		await minioClient.putObject(bucket, fileName, buffer, file.size, {
			"Content-Type": file.type,
		});

		const databaseUrl = publicAssetUrl(`/${bucket}/${fileName}`);
		const previewUrl = databaseUrl;
		c.var.logger.info({ fileName }, "Avatar uploaded successfully");
		return c.json(success({ previewUrl, databaseUrl }));
	});

	router.post(
		"/update-user",
		authMiddleware,
		zValidator("json", updateUserSchema, validationError),
		withPrisma,
		async (c) => {
			const data = c.req.valid("json");
			const user = c.get("user");
			const prisma = c.get("prisma");
			const updatedUser = await prisma.$transaction(async (tx) => {
				const updated = await tx.user.update({
					where: { id: user.userId },
					data: createUserUpdateInput(data),
					select: selectUser,
				});
				if (updated.isTimingTask && (!updated.email || !updated.timingTaskTime))
					throw new HTTPException(400);
				return updated;
			});

			c.var.logger.info({ userId: user.userId }, "User updated successfully");
			return c.json(success(updatedUser));
		},
	);

	return router;
};
