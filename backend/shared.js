/*
  Shared front end files – the same data and rules on the server
  Purpose: the server uses the front end's own files, so there is only one copy of each:
  - frontend/assets/js/mock-data.js → the events and their sessions (window.HubData)
  - frontend/assets/js/validate.js  → the field rules for names, emails and phones (window.HubValidate)
  Both files are written for the browser and put their result on "window".
  Here they run in a small sandbox (Node's vm module) that has its own "window" object,
  and the server reads the results from it. The files themselves are not changed.
*/

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const scriptsFolder = path.join(__dirname, '..', 'frontend', 'assets', 'js');

// Runs one browser script and returns its "window" with what the script added to it
function runBrowserScript(fileName) {
  const filePath = path.join(scriptsFolder, fileName);
  const code = fs.readFileSync(filePath, 'utf8');
  const sandbox = {
    window: {}
  };

  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: filePath });

  return sandbox.window;
}

const hubData = runBrowserScript('mock-data.js').HubData;
const hubValidate = runBrowserScript('validate.js').HubValidate;

module.exports = {
  hubData: hubData,
  hubValidate: hubValidate
};
