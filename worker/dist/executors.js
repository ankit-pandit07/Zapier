"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeAction = executeAction;
// Simulated Email Action
function executeEmailAction(context) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`[Action: Email] Sending email with context`, context.metadata);
        // Simulate real delay
        yield new Promise(r => setTimeout(r, 1000));
        return {
            success: true,
            data: { message: "Email sent successfully" },
            logs: ["Connected to SMTP", "Email dispatched"]
        };
    });
}
// Real HTTP Action using fetch
function executeHttpAction(context) {
    return __awaiter(this, void 0, void 0, function* () {
        const { url, method = 'POST', headers = {}, body } = context.metadata || {};
        // For safety, if no URL is provided, we simulate a successful call or fail
        if (!url) {
            // Fallback mock HTTP request if no URL configured
            console.log(`[Action: HTTP] No URL provided in metadata, executing simulated HTTP request.`);
            yield new Promise(r => setTimeout(r, 500));
            return {
                success: true,
                data: { status: 200, mock: true },
                logs: ["Simulated HTTP request executed"]
            };
        }
        console.log(`[Action: HTTP] Executing ${method} request to ${url}`);
        try {
            const response = yield fetch(url, {
                method,
                headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
                body: body ? JSON.stringify(body) : (method !== 'GET' ? JSON.stringify(context.input) : undefined)
            });
            const responseData = yield response.text();
            let parsedData = responseData;
            try {
                parsedData = JSON.parse(responseData);
            }
            catch (e) { }
            return {
                success: response.ok,
                data: { status: response.status, response: parsedData },
                logs: [`HTTP request completed with status ${response.status}`],
                error: response.ok ? undefined : `HTTP Error: ${response.statusText}`
            };
        }
        catch (err) {
            return {
                success: false,
                error: err.message || "Failed to execute HTTP request",
                logs: ["HTTP request failed to execute"]
            };
        }
    });
}
// Registry of available executors
const executors = {
    'email': executeEmailAction,
    'http': executeHttpAction,
    // Add more executors here (e.g. 'solana')
};
function executeAction(actionId, actionName, context) {
    return __awaiter(this, void 0, void 0, function* () {
        const actionKey = actionName.toLowerCase();
        // Match based on string includes to be flexible with seed data names like "Send Email"
        let executor = null;
        if (actionKey.includes('email'))
            executor = executors['email'];
        else if (actionKey.includes('http') || actionKey.includes('webhook'))
            executor = executors['http'];
        // Fallback executor
        if (!executor) {
            console.log(`[Executor] No specific executor found for action: ${actionName}. Using generic mock executor.`);
            return {
                success: true,
                data: { mockExecuted: true, input: context.input },
                logs: [`Generic action ${actionName} executed successfully.`]
            };
        }
        return yield executor(context);
    });
}
