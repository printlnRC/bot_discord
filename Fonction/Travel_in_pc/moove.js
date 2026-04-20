const fs = require('node:fs');


function cd() {
    try {
        process.chdir('..');
        const currentDir = process.cwd();
        console.log('Répertoire changé vers :', currentDir);
        return currentDir;
    } catch (error) {
        console.error('Erreur lors du changement de répertoire :', error);
        return false;
    }
}

function cd_folder(folder) {
    try {
        process.chdir(folder);
        const currentDir = process.cwd();
        console.log('Répertoire changé vers :', currentDir);
        return currentDir;
    } catch (error) {
        console.error('Erreur lors du changement de répertoire :', error);
        return false;
    }
}

function ls_folder(folder = '.') {
    try {
        const files = fs.readdirSync(folder);
        console.log('Contenu du répertoire :', files);
        return files;
    } catch (error) {
        console.error('Erreur lors de la lecture du répertoire :', error);
        return false;
    }
}

// Exemple d'utilisation
// cd(); // Change de répertoire vers le parent
// cd_folder('nom_du_dossier'); // Change de répertoire vers un dossier spécifique
// ls_folder(); // Affiche le contenu du répertoire courant
module.exports = { cd, cd_folder, ls_folder};