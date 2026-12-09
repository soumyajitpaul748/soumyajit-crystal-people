export async function POST(req) {
  try {
    const { action, payload } = await req.json();
    let system;
    let json = false;

    if (action === "check") {
      json = true;
      system = `You are a strict but fair reviewer of a manager's monthly performance review. Scores are 1-5 (5 is best) for output quality, attendance and teamwork.
Return ONLY valid JSON: {"consistent": boolean, "issues": string[], "improved_comment": string}

Rules:
- Set consistent to false if ANY of these is true: (a) the comment contradicts the scores (e.g. high scores but the comment mentions missed deadlines or lateness, or low scores but only praise), (b) the comment is vague or generic (e.g. "good", "fine", "needs work") with no concrete example, (c) the comment ignores a dimension that has an extreme score (1, 2 or 5).
- issues: short, specific sentences saying what is wrong. Empty array only if the comment is specific and matches the scores.
- improved_comment: if the comment is vague, do NOT invent facts. Instead write a template that keeps the manager's meaning and leaves clear placeholders, for example "Good output this month. [Add one specific task or result]. Attendance was [..]. [Add one example of teamwork]." If the comment already has facts, rewrite it to be clearer and more actionable using only those facts.`;
    } else if (action === "summary") {
      system = `You are a friendly HR assistant. You get up to 3 monthly reviews of one employee (scores 1-5 plus manager comment), oldest first.
Write to the employee directly:
1) A trend summary in 3 sentences (what improved, what dropped, overall direction).
2) "Next steps": 2-3 concrete improvement actions, prioritising the lowest scoring area.
Do not invent facts beyond the data. Keep it short and encouraging.`;
    } else {
      return Response.json({ error: "bad action" }, { status: 400 });
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0.3,
        messages: [
          { role: "system", content: system },
          { role: "user", content: JSON.stringify(payload) },
        ],
        ...(json && { response_format: { type: "json_object" } }),
      }),
    });

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) {
      return Response.json({ error: data.error?.message || "No AI response" }, { status: 500 });
    }
    return Response.json({ result: json ? JSON.parse(text) : text });
  } catch (e) {
    return Response.json({ error: "AI failed" }, { status: 500 });
  }
}