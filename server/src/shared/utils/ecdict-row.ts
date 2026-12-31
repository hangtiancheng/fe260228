import { parse } from "csv-parse/sync";
import { z } from "zod";

const nullableTextSchema = z.string().nullable();

export const WordBookImportRowSchema = z.object({
	bnc: nullableTextSchema,
	cet4: z.boolean(),
	cet6: z.boolean(),
	collins: nullableTextSchema,
	definition: nullableTextSchema,
	exchange: nullableTextSchema,
	frq: z.int32().positive().nullable(),
	gk: z.boolean(),
	gre: z.boolean(),
	ielts: z.boolean(),
	ky: z.boolean(),
	oxford: nullableTextSchema,
	phonetic: nullableTextSchema,
	pos: nullableTextSchema,
	tag: nullableTextSchema,
	toefl: z.boolean(),
	translation: nullableTextSchema,
	word: z.string().trim().min(1),
	zk: z.boolean(),
});

export type WordBookImportRow = z.infer<typeof WordBookImportRowSchema>;

export function parseCsvLine(line: string): string[] {
	const records: string[][] = parse(line);
	if (records.length !== 1) throw new Error("Expected one CSV record");
	return records[0];
}

function parseTagToBoolean(tagValue: string) {
	const tags = tagValue
		? tagValue.split(/\s+/).filter((item) => item.trim() !== "")
		: [];

	return {
		cet4: tags.includes("cet4"),
		cet6: tags.includes("cet6"),
		gk: tags.includes("gk"),
		gre: tags.includes("gre"),
		ielts: tags.includes("ielts"),
		ky: tags.includes("ky"),
		toefl: tags.includes("toefl"),
		zk: tags.includes("zk"),
	};
}

function emptyToNull(value: string | undefined): string | null {
	return value && value.length > 0 ? value : null;
}

export function createWordBookImportRow(
	headers: readonly string[],
	line: string | readonly string[],
): WordBookImportRow {
	const values = typeof line === "string" ? parseCsvLine(line) : line;
	if (values.length !== headers.length) throw new Error("Invalid column count");
	const rowData: Record<string, string> = {};

	headers.forEach((header, index) => {
		rowData[header] = values[index] ?? "";
	});

	const rank = rowData.frq?.trim() ?? "";
	if (rank && !/^\d+$/.test(rank)) throw new Error("Invalid frequency rank");
	return WordBookImportRowSchema.parse({
		...parseTagToBoolean(rowData.tag ?? ""),
		bnc: emptyToNull(rowData.bnc),
		collins: emptyToNull(rowData.collins),
		definition: emptyToNull(rowData.definition),
		exchange: emptyToNull(rowData.exchange),
		frq: Number(rank) || null,
		oxford: emptyToNull(rowData.oxford),
		phonetic: emptyToNull(rowData.phonetic),
		pos: emptyToNull(rowData.pos),
		tag: emptyToNull(rowData.tag),
		translation: emptyToNull(rowData.translation),
		word: rowData.word ?? "",
	});
}
