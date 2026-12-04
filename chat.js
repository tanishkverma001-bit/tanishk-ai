export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      return Response.json({ error: "AI binding is missing. Add a Workers AI binding named AI in Cloudflare Pages settings." }, { status: 503 });
    }
    const body = await request.json();
    const incoming = Array.isArray(body.messages) ? body.messages : [];
    const messages = incoming
      .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
      .slice(-16)
      .map(m => ({ role: m.role, content: m.content.slice(0, 6000) }));
    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return Response.json({ error: "Send a message to start chatting." }, { status: 400 });
    }
    const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        { role: "system", content: "You are TANISHK AI, a helpful, clear, and friendly AI assistant. Answer accurately. If unsure, say so. Use concise formatting when useful." },
        ...messages
      ],
      max_tokens: 900
    });
    return Response.json({ reply: result.response || "I couldn't generate a response. Please try again." });
  } catch (error) {
    return Response.json({ error: "The AI request failed. Please try again later." }, { status: 500 });
  }
}
