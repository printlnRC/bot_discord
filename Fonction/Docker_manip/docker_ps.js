const { execFile } = require("node:child_process");

function dockerPs() {
  return new Promise((resolve, reject) => {
    execFile(
      "docker",
      ["ps", "--format", "table {{.Names}}\t{{.Image}}\t{{.Status}}"],
      (error, stdout) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(stdout.trim());
      }
    );
  });
}

module.exports = { dockerPs };