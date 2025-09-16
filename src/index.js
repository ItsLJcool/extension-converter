const fs = require('fs');
const path = require('path');
const readline = require('readline');

class Manager {
    static convertExtension = ".hx";
    static extension = ".hxs";
    static path = __dirname;

    static toString() {
        return `Convert: ${this.convertExtension} → ${this.extension}\nPath: ${this.path}`;
    }
}

function changeExtensionInDir(dir, oldExt, newExt) {
    fs.readdir(dir, (err, files) => {
        if (err) throw err;

        files.forEach(file => {
            const filePath = path.join(dir, file);
            console.log(`Processing: ${filePath}`);

            fs.lstat(filePath, (err, stats) => {
                if (err) throw err;

                if (stats.isDirectory()) {
                    // Recurse into subdirectory
                    changeExtensionInDir(filePath, oldExt, newExt);
                } else {
                    // Process file
                    if (path.extname(file) === oldExt) {
                        const parsed = path.parse(filePath);
                        const newFilePath = path.join(parsed.dir, parsed.name + newExt);

                        fs.rename(filePath, newFilePath, (err) => {
                            if (err) throw err;
                            console.log(`Renamed: ${filePath} → ${newFilePath}`);
                        });
                    }
                }
            });
        });
    });
}
function main() {
    const _args = process.argv.slice(2);
    if (_args.length < 1) {
        console.log(`Usage: [-convert <extension> (Default: ${Manager.convertExtension})] [-ext <extension> (Default: ${Manager.extension})] [-path <path> (Default: Current directory)]`);
        return;
    }
    while (_args.length > 0) {
        const arg = _args.shift();
        if (arg.startsWith("-")) {
            switch (arg) {
                case "-convert":
                    Manager.convertExtension = _args.shift();
                    if (!Manager.convertExtension.startsWith(".")) Manager.convertExtension = `.${Manager.convertExtension}`;
                    break;
                case "-ext":
                    Manager.extension = _args.shift();
                    if (!Manager.extension.startsWith(".")) Manager.extension = `.${Manager.extension}`;
                    break;
                case "-path": Manager.path = _args.shift(); break;
                default: console.log(`Unknown argument: ${arg}`); break;
            }
        }
    }

    console.log(Manager.toString());
    
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    // Ask a question
    rl.question('\nAre you sure you want to convert all files in this directory? [y/n]\n', (answer) => {
        console.log("\n");
        switch(answer.toLowerCase()) {
            case "y":
            case "yes":
                changeExtensionInDir(Manager.path, Manager.convertExtension, Manager.extension);
                break;
            default:
                console.log("Canceling...");
                break;
        }
        rl.close();
    });
}


main();