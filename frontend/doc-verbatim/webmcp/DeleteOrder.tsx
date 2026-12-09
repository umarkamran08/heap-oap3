useFrontendTool({
  name: "deleteOrder",
  description: "Delete one of the signed-in user's orders",
  parameters: z.object({ orderId: z.string() }),
  handler: async ({ orderId }) => deleteOrder(orderId),
  webmcp: false,
});
