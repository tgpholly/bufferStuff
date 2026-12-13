// Copyright (c) Holly Stubbs (tgpholly) - Licensed under MIT
// Check LICENSE in repository root for more information.

// fileSmasher ~.~
// for when you're just too lazy to
// do it properly.

import { readdirSync, lstatSync, readFileSync, writeFileSync } from "fs";
import { join, resolve } from "path";

const tsFileData:Array<string> = new Array<string>();
let smashedFiles = 0;

const projectRootPath = resolve(__dirname, "..");

function readDir(nam:string) {
	const files = readdirSync(nam);
	for (const file of files) {
		if (nam == projectRootPath && (file.startsWith(".") || file == "tooling" || file == "lib" || file == "node_modules" || file == "combined.ts")) {
			continue;
		}

		const filePath = join(nam, file);
		if (lstatSync(filePath).isDirectory()) {
			readDir(filePath);
		} else if (file.endsWith(".ts")) {
			tsFileData.push(readFileSync(filePath).toString());
			smashedFiles++;
		}
	}
}

readDir(projectRootPath);

const combinedFiles = tsFileData.join("\n");

const splitLines = combinedFiles.split("\n");
const resultLines:Array<string> = new Array<string>();

const unExport = [
	"class:ReaderBase",
	"class:ReaderLE",
	"class:ReaderBE",
	"class:WriterBase",
	"class:WriterLE",
	"class:WriterBE"
];

function checkForMatchAndReplace(s:string) {
	for (const tUExp of unExport) {
		const spl = tUExp.split(":");
		const type = spl[0];
		if (s.startsWith(`export ${type} ${spl[1]}`)) {
			return s.replace(`export ${type} ${spl[1]}`, `${type} ${spl[1]}`).replace("export default", "export");
		}
		if (s.startsWith(`export default ${type} ${spl[1]}`)) {
			return s.replace(`export default ${type} ${spl[1]}`, `${type} ${spl[1]}`).replace("export default", "export");
		}
	}

	return s.replace("export default", "export");
}

// Let's process the file to make it usable
for (const line of splitLines) {
	// Throw away imports as they aren't needed
	// TODO: Add allow list for npm module imports
	if (line.startsWith("import")) {
		continue;
	}
	// Fix up classes, interfaces and such.
	resultLines.push(checkForMatchAndReplace(line));
}

writeFileSync("./combined.ts", resultLines.join("\n"));
console.log(`Success! Smashed ${smashedFiles} files.`);