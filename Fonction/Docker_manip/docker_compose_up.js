const { execFile } = require("node:child_process");

function docker_compose_up() {
  return new Promise((resolve, reject) => {
    execFile("docker-compose", ["up", "-d"], (error, stdout, stderr) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(stdout.trim() || stderr.trim());
    });
  });
}

module.exports = { docker_compose_up };
