#!/usr/bin/env node
/**
 * Japan Business Intelligence MCP Server
 *
 * Provides Japanese holidays and business day calculation tools
 * via the Model Context Protocol (MCP).
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { zodToJsonSchema } from "zod-to-json-schema";
import { getHolidaysTool, isHolidayTool, isBusinessDayTool, nextBusinessDayTool, countBusinessDaysTool, } from "./tools/holidays.js";
import { searchIndicatorsTool, getIndicatorDataTool, getRegionsTool, } from "./tools/dashboard.js";
import { searchStatisticsTool, getStatsDataTool, getMetaInfoTool, } from "./tools/estat.js";
// All available tools
const tools = [
    getHolidaysTool,
    isHolidayTool,
    isBusinessDayTool,
    nextBusinessDayTool,
    countBusinessDaysTool,
    // Dashboard tools (Statistics Dashboard API — no auth required)
    searchIndicatorsTool,
    getIndicatorDataTool,
    getRegionsTool,
    // e-Stat API tools (requires ESTAT_APP_ID)
    searchStatisticsTool,
    getStatsDataTool,
    getMetaInfoTool,
];
// Build a lookup map for CallTool dispatch
const toolMap = new Map(tools.map((t) => [t.name, t]));
// Create the MCP server
const server = new Server({
    name: "japan-business-intelligence-mcp",
    version: "0.1.0",
}, {
    capabilities: {
        tools: {},
    },
});
/**
 * Handler: tools/list
 * Returns the list of available tools with JSON Schema input definitions.
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: tools.map((tool) => {
            const jsonSchema = zodToJsonSchema(tool.schema, {
                target: "jsonSchema7",
            });
            return {
                name: tool.name,
                description: tool.description,
                inputSchema: {
                    type: "object",
                    properties: jsonSchema.properties,
                    required: jsonSchema.required,
                },
            };
        }),
    };
});
/**
 * Handler: tools/call
 * Dispatches tool calls to the appropriate handler after zod validation.
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const tool = toolMap.get(name);
    if (!tool) {
        return {
            content: [
                {
                    type: "text",
                    text: `Error: Unknown tool "${name}". Available tools: ${tools.map((t) => t.name).join(", ")}`,
                },
            ],
            isError: true,
        };
    }
    // Validate arguments with zod
    const parseResult = tool.schema.safeParse(args);
    if (!parseResult.success) {
        return {
            content: [
                {
                    type: "text",
                    text: `Error: Invalid arguments for "${name}": ${parseResult.error.message}`,
                },
            ],
            isError: true,
        };
    }
    try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return await tool.handler(parseResult.data);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`Tool "${name}" error:`, message);
        return {
            content: [
                {
                    type: "text",
                    text: `Error executing "${name}": ${message}`,
                },
            ],
            isError: true,
        };
    }
});
/**
 * Start the server with STDIO transport.
 */
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Japan Business Intelligence MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map