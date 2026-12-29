const { LLMWhispererClientV2 } = require("../index");

const operations = [
  ["usage", (client) => client.getUsageInfo()],
  ["whisper", (client) => client.whisper({ url: "https://example.com/document.pdf" })],
  ["status", (client) => client.whisperStatus("hash")],
  ["retrieve", (client) => client.whisperRetrieve("hash")],
  ["register webhook", (client) => client.registerWebhook("https://example.com", "token", "name")],
  ["update webhook", (client) => client.updateWebhookDetails("name", "https://example.com", "token")],
  ["get webhook", (client) => client.getWebhookDetails("name")],
  ["delete webhook", (client) => client.deleteWebhookDetails("name")],
  ["detail", (client) => client.whisperDetail("hash")],
  ["highlights", (client) => client.getHighlightData("hash", "1")],
];

describe.each([
  ["default", {}, 200000],
  ["custom", { apiTimeout: 1.5 }, 1500],
])("%s API timeout", (_, options, expected) => {
  test.each(operations)("applies to %s", async (_, operation) => {
    const client = new LLMWhispererClientV2({
      baseUrl: "https://example.com/v2",
      apiKey: "test-key",
      loggingLevel: "error",
      ...options,
    });
    const adapter = jest.fn(async (config) => ({
      data: {},
      status: config.url.endsWith("/whisper")
        ? 202
        : config.url.endsWith("/whisper-manage-callback") && config.method === "post"
          ? 201
          : 200,
      headers: {},
      statusText: "OK",
      config,
    }));
    client.client.defaults.adapter = adapter;
    await operation(client);
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(adapter.mock.calls[0][0].timeout).toBe(expected);
  });
});
