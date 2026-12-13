// Copyright (c) Holly Stubbs (tgpholly) - Licensed under MIT
// Check LICENSE in repository root for more information.

import { readFileSync, writeFileSync } from "fs";
import { minify } from "terser";

const BROWSER_BUILD_PATH = "./lib/bufferStuff.browser.js";
const MINIFIED_BROWSER_BUILD_PATH = "./lib/bufferStuff.browser.min.js";

const nodeBuild = readFileSync("./lib/index.js", "utf8");

const browserBuild = `(function () {
"use strict";
const exports = {};
${nodeBuild}
Object.assign(globalThis, exports);
})();
`;

(async () => {
	const minified = await minify(browserBuild, { compress: true, mangle: true });
	if (minified.code === undefined) {
		throw new Error("Minifying the browser build produced no output");
	}

	writeFileSync(BROWSER_BUILD_PATH, browserBuild);
	writeFileSync(MINIFIED_BROWSER_BUILD_PATH, minified.code);
	console.log(`Wrote ${BROWSER_BUILD_PATH} and ${MINIFIED_BROWSER_BUILD_PATH}`);
})();