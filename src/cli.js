#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { analyzeSnapshot, renderMarkdown } from './watchdog.js';

const inputPath = process.argv[2] || 'data/sample-seller-snapshot.json';
const outputPath = process.argv[3] || 'exports/daily-summary.md';

const raw = fs.readFileSync(inputPath, 'utf8');
const snapshot = JSON.parse(raw);
const analysis = analyzeSnapshot(snapshot);
const markdown = renderMarkdown(analysis);

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, markdown, 'utf8');

console.log(JSON.stringify({
  status: analysis.status,
  actions: analysis.actions.map((action) => action.code),
  outputPath,
}, null, 2));
