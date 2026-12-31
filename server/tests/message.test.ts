import { describe, expect, test } from "vitest";
import {
	parseAgentStreamChunk,
	toHistoryItem,
} from "../src/modules/ai/message.js";

describe("AI message parsing", () => {
	test("narrows streamed agent chunks", () => {
		expect(
			parseAgentStreamChunk([
				{
					content: "hello",
					type: "ai",
					additional_kwargs: { reasoning_content: "thinking" },
				},
			]),
		).toEqual({
			content: "hello",
			type: "ai",
			additional_kwargs: { reasoning_content: "thinking" },
		});
	});

	test("preserves answer chunks and history when reasoning_content is null", () => {
		const answer = {
			type: "ai",
			content: "Hello",
			additional_kwargs: { reasoning_content: null },
		};
		expect(parseAgentStreamChunk([answer])?.content).toBe("Hello");
		expect(toHistoryItem(answer)).toEqual({
			role: "ai",
			type: "chat",
			content: "Hello",
			reasoning: undefined,
		});
	});

	test("rejects unknown history messages", () => {
		expect(toHistoryItem({ content: 1 })).toBeNull();
	});

	test("normalizes history messages to the client chat contract", () => {
		expect(
			toHistoryItem({
				content: "hi there",
				type: "ai",
				additional_kwargs: { reasoning_content: "thinking" },
			}),
		).toEqual({
			content: "hi there",
			role: "ai",
			type: "chat",
			reasoning: "thinking",
		});
		expect(toHistoryItem({ content: "hello", type: "human" })).toEqual({
			content: "hello",
			role: "human",
			type: "chat",
			reasoning: undefined,
		});
	});

	test("drops non-chat history messages", () => {
		expect(toHistoryItem({ content: "sys", type: "system" })).toBeNull();
		expect(toHistoryItem({ content: "tool output", type: "tool" })).toBeNull();
	});
});
test("shows the original question without search context", () => {
	expect(
		toHistoryItem({
			type: "human",
			content: "references and question",
			additional_kwargs: { originalQuestion: "question" },
		})?.content,
	).toBe("question");
});
