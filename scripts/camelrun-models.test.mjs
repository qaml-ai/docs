import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../camelrun/', import.meta.url);
const read = name => readFileSync(new URL(name, dir), 'utf8');

// Retirement notices still name these models in prose. Check the examples a
// reader can copy and the catalog of currently offered models separately.
const retired = /(?<![\w.-])(?:gpt-image-1(?:-mini|\.5(?:-2025-12-16)?)?|chatgpt-image-latest|claude-sonnet-4(?:-0|-20250514|-5(?:-20250929)?)?|openai\/gpt-5(?:-mini|-nano|-pro)?|gemini\/gemini-2\.5-(?:flash|pro))(?![\w.-])/i;
const retiringAudio = /\b(?:whisper-1|gpt-4o-mini-tts|tts-1(?:-hd)?)\b/i;

test('camelRun examples use current models and supported voice routes', () => {
	for (const name of readdirSync(dir).filter(name => name.endsWith('.mdx'))) {
		const page = read(name);
		for (const [, body] of page.matchAll(/^```[^\n]*\n([\s\S]*?)^```/gm)) {
			assert.doesNotMatch(body, retired, name);
			assert.doesNotMatch(body, retiringAudio, name);
			if (/\/v2\/(?:speech|transcriptions)\b|\.media\.(?:speech|transcribe)\(/.test(body)) {
				assert.doesNotMatch(body, /\bgpt-(?:realtime|live-transcribe)\b/i, name);
			}
		}
		assert.doesNotMatch(page, /\/v2\/voice\/sessions\b|client\.voice\.(createSession|invokeTool)\b/, name);
	}
});

test('camelRun pricing excludes retired models from the active catalog', () => {
	const catalog = read('pricing.mdx').match(/^\| `[^`]+\/[^`]+`.*$/gm);
	assert.ok(catalog?.length, 'expected provider/model pricing rows');
	for (const row of catalog) assert.doesNotMatch(row, retired);
});
