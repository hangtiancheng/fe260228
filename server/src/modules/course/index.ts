import { Hono } from "hono";
import withPrisma from "../../shared/prisma/index.js";
import { publicAssetUrl } from "../../shared/utils/minio.js";
import { success } from "../../shared/utils/response.js";
import type { HonoContext } from "../../types/index.js";
import { formatCourse } from "./service.js";

const courseRouter = new Hono<HonoContext>();

courseRouter.get("/list", withPrisma, async (c) => {
	const prisma = c.get("prisma");
	const courses = await prisma.course.findMany({ orderBy: { value: "asc" } });
	const list = courses.map((course) =>
		formatCourse({
			...course,
			url: course.url.startsWith("/") ? publicAssetUrl(course.url) : course.url,
		}),
	);
	c.var.logger.info({ count: list.length }, "Fetched course list");
	return c.json(success(list));
});

export default courseRouter;
