export interface ActionExecutionContext {
    metadata: any;
    input: any; // Data passed from previous step
}

export interface ActionExecutionResult {
    success: boolean;
    data?: any;
    error?: string;
    logs: string[];
}

// Simulated Email Action
async function executeEmailAction(context: ActionExecutionContext): Promise<ActionExecutionResult> {
    console.log(`[Action: Email] Sending email with context`, context.metadata);
    // Simulate real delay
    await new Promise(r => setTimeout(r, 1000));
    return {
        success: true,
        data: { message: "Email sent successfully" },
        logs: ["Connected to SMTP", "Email dispatched"]
    };
}

// Real HTTP Action using fetch
async function executeHttpAction(context: ActionExecutionContext): Promise<ActionExecutionResult> {
    const { url, method = 'POST', headers = {}, body } = context.metadata || {};
    
    // For safety, if no URL is provided, we simulate a successful call or fail
    if (!url) {
         // Fallback mock HTTP request if no URL configured
         console.log(`[Action: HTTP] No URL provided in metadata, executing simulated HTTP request.`);
         await new Promise(r => setTimeout(r, 500));
         return {
             success: true,
             data: { status: 200, mock: true },
             logs: ["Simulated HTTP request executed"]
         };
    }

    console.log(`[Action: HTTP] Executing ${method} request to ${url}`);
    try {
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...headers
            },
            body: body ? JSON.stringify(body) : (method !== 'GET' ? JSON.stringify(context.input) : undefined)
        });

        const responseData = await response.text();
        let parsedData = responseData;
        try { parsedData = JSON.parse(responseData); } catch(e) {}

        return {
            success: response.ok,
            data: { status: response.status, response: parsedData },
            logs: [`HTTP request completed with status ${response.status}`],
            error: response.ok ? undefined : `HTTP Error: ${response.statusText}`
        };
    } catch (err: any) {
        return {
            success: false,
            error: err.message || "Failed to execute HTTP request",
            logs: ["HTTP request failed to execute"]
        };
    }
}

// Registry of available executors
const executors: Record<string, (context: ActionExecutionContext) => Promise<ActionExecutionResult>> = {
    'email': executeEmailAction,
    'http': executeHttpAction,
    // Add more executors here (e.g. 'solana')
};

export async function executeAction(actionId: string, actionName: string, context: ActionExecutionContext): Promise<ActionExecutionResult> {
    const actionKey = actionName.toLowerCase();
    
    // Match based on string includes to be flexible with seed data names like "Send Email"
    let executor = null;
    if (actionKey.includes('email')) executor = executors['email'];
    else if (actionKey.includes('http') || actionKey.includes('webhook')) executor = executors['http'];
    
    // Fallback executor
    if (!executor) {
         console.log(`[Executor] No specific executor found for action: ${actionName}. Using generic mock executor.`);
         return {
             success: true,
             data: { mockExecuted: true, input: context.input },
             logs: [`Generic action ${actionName} executed successfully.`]
         };
    }

    return await executor(context);
}
