import { Prisma } from "../../generated/prisma/client.js";
export const formatCourse = <
	Course extends { readonly price: Prisma.Decimal | string | number },
>(
	course: Course,
) => ({
	...course,
	price: new Prisma.Decimal(course.price).toFixed(2),
});
