import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      return NextResponse.json({ error: "مفتاح الذكاء الاصطناعي غير مضبوط على الخادم. أضف OPENAI_API_KEY في إعدادات الاستضافة." }, { status: 503 });
    }
    const body = await req.json();
    const messages = body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
      return NextResponse.json({ error: "الرسائل غير صالحة أو تجاوزت الحد." }, { status: 400 });
    }
    const clean = messages.map((m: { role?: string; content?: string }) => {
      if (!["user", "assistant"].includes(m.role ?? "") || typeof m.content !== "string") throw new Error("رسالة غير صالحة");
      return { role: m.role as "user" | "assistant", content: m.content.slice(0, 12000) };
    });
    const client = new OpenAI({ apiKey: key });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: "أنت SYRIAN AI، مساعد ذكي ودقيق يتحدث العربية بوضوح وبأسلوب ودود، ويمكنه استخدام اللهجة السورية عند طلبها. لا تدّعِ أنك بحثت على الإنترنت أو تعرف معلومات حديثة إذا لم تتوفر لك أداة بحث. وضّح عدم اليقين، وقدّم إجابات مفيدة وآمنة." },
        ...clean
      ],
      temperature: 0.7,
      max_tokens: 1800
    });
    return NextResponse.json({ reply: completion.choices[0]?.message?.content ?? "لم أتمكن من إنشاء رد." });
  } catch (error) {
    console.error("SYRIAN AI chat error:", error);
    return NextResponse.json({ error: "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي. تحقق من إعدادات المفتاح أو حاول لاحقًا." }, { status: 500 });
  }
}