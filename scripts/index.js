import { renderButton } from "./renderUI/button-paypal.ui.js";
import { initPathnameTracker } from "./handlers/global-event.handler.js";

// set variable global for app
const CA_LATTEX = {

}

function runScript() {
    renderButton();
    initPathnameTracker();
}

function buildScript() {
    document.addEventListener('DOMContentLoaded', () => {
        runScript();
        console.log('Import Product App TAE extension loaded');
    });
}

buildScript();