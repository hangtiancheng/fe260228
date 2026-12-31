import { createReadStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { parse } from "csv-parse";
import {
	createWordBookImportRow,
	type WordBookImportRow,
} from "./ecdict-row.js";
import { validateWordBookCsvHeaders } from "./word-book-csv-schema.js";
import {
	createWordBookImportPool,
	getDefaultWordBookImportWorkerCount,
} from "./word-book-import-worker-pool.js";

const batchSize = 2000;

export interface ReadLargeCsvOptions {
	readonly workerCount?: number;
}

export interface ReadLargeCsvResult {
	readonly insertedRows: number;
	readonly processedRows: number;
	readonly workerCount: number;
}

export async function readLargeCsv(
	filepath: string,
	options: ReadLargeCsvOptions = {},
): Promise<ReadLargeCsvResult> {
	const workerCount =
		options.workerCount ?? getDefaultWordBookImportWorkerCount();
	if (!Number.isInteger(workerCount) || workerCount < 1 || workerCount > 16)
		throw new RangeError("Expected 1 to 16 workers");
	const workerPool = createWordBookImportPool({ workerCount });
	let lineCount = 0;
	let totalInserted = 0;
	let batch: WordBookImportRow[] = [];
	let tasks: Promise<void>[] = [];
	let failure: unknown;
	async function flush() {
		const rows = batch;
		batch = [];
		tasks.push(
			workerPool
				.use(async (worker) => {
					const count = await worker.importBatch(rows);
					totalInserted += count;
				})
				.catch((err) => {
					failure = err;
				}),
		);
		if (tasks.length >= workerCount) {
			await Promise.all(tasks);
			tasks = [];
			if (failure) throw failure;
		}
	}
	try {
		await pipeline(
			createReadStream(filepath),
			parse({ bom: true, skip_empty_lines: true, max_record_size: 1048576 }),
			async (source: AsyncIterable<string[]>) => {
				let headers: string[] = [];
				for await (const values of source) {
					if (failure) throw failure;
					if (++lineCount === 1) {
						headers = values;
						const { valid, missing } = validateWordBookCsvHeaders(headers);
						if (!valid || new Set(headers).size !== headers.length)
							throw new Error(
								`Invalid or missing CSV headers: ${missing.join(", ")}`,
							);
						continue;
					}
					try {
						batch.push(createWordBookImportRow(headers, values));
					} catch (err) {
						throw new Error(
							`Invalid CSV record ${lineCount}: ${err instanceof Error ? err.message : "invalid row"}`,
							{ cause: err },
						);
					}
					if (batch.length >= batchSize) await flush();
				}
				if (lineCount < 2) throw new Error("CSV contains no words");
				if (batch.length) await flush();
				await Promise.all(tasks);
				if (failure) throw failure;
			},
		);
		console.log(
			`Processed ${(lineCount - 1).toLocaleString()} lines. Inserted ${totalInserted.toLocaleString()} records with ${workerCount.toLocaleString()} workers.`,
		);
		return {
			insertedRows: totalInserted,
			processedRows: lineCount - 1,
			workerCount,
		};
	} catch (err) {
		const errorMessage = err instanceof Error ? err.message : "Unknown error";
		console.error("Error:", errorMessage);
		throw new Error(`Failed to read large CSV file: ${errorMessage}`);
	} finally {
		await workerPool.drain();
		await workerPool.clear();
	}
}
