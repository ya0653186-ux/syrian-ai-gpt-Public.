"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Menu, Plus, Send, Sparkles, User, Trash2 } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
const starter: Message[] = [{ role: "assistant", content: "أهلًا فيك! أنا الذكاء الاصطناعي السوري 🇸🇾\nكيف فيني ساعدك اليوم؟ اسألني، اطلب كتابة أو شرح، أو شاركني فكرة." }];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>(starter);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  async function send(text = input) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    const next = [...messages, { role: "user" as const, content: prompt }];
    setMessages(next); setInput(""); setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(1) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر الاتصال");
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setMessages([...next, { role: "assistant", content: e instanceof Error ? e.message : "صار خطأ غير متوقع." }]);
    } finally { setBusy(false); }
  }

  function fresh() { setMessages(starter); setInput(""); }

  return <main className="shell">
    <aside className={sidebar ? "sidebar open" : "sidebar"}>
      <div className="brand"><div className="logo"><Sparkles size={21}/></div><div><strong>SYRIAN AI</strong><small>الذكاء الاصطناعي السوري</small></div></div>
      <button className="newchat" onClick={fresh}><Plus size={18}/> محادثة جديدة</button>
      <div className="sidehint">مساعدك الذكي بالعربية</div>
      <div className="sidebottom">نسخة أولية قيد التطوير</div>
    </aside>
    <section className="main">
      <header><button className="iconbtn mobile" onClick={() => setSidebar(!sidebar)} aria-label="القائمة"><Menu/></button><div className="headtitle"><span className="status"></span> الذكاء الاصطناعي السوري</div><button className="iconbtn" onClick={fresh} title="محادثة جديدة"><Trash2 size={18}/></button></header>
      <div className="chat">
        {messages.length === 1 ? <div className="welcome"><div className="heroicon"><Bot size={34}/></div><h1>شو حابب نعمل اليوم؟</h1><p>اسأل، اكتب، تعلّم، أو خلّينا نفكّر سوا.</p><div className="suggestions">
          {["اشرح لي الذكاء الاصطناعي ببساطة","ساعدني أكتب فكرة مشروع","لخّص لي موضوعًا مهمًا"].map(s => <button key={s} onClick={() => send(s)}>{s}</button>)}
        </div></div> : <div className="messages">{messages.slice(1).map((m,i)=><article key={i} className={m.role}><div className="avatar">{m.role === "assistant" ? <Sparkles size={17}/> : <User size={17}/>}</div><div className="bubble">{m.content}</div></article>)}</div>}
        {busy && <article className="assistant"><div className="avatar"><Sparkles size={17}/></div><div className="bubble typing">عم فكّر بالجواب <span>•••</span></div></article>}
        <div ref={bottom}/>
      </div>
      <div className="composerwrap"><form className="composer" onSubmit={e => { e.preventDefault(); send(); }}><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder="اكتب رسالتك هون..." rows={1}/><button className="send" disabled={!input.trim()||busy} aria-label="إرسال"><Send size={19}/></button></form><p className="disclaimer">قد يخطئ الذكاء الاصطناعي. تحقّق من المعلومات المهمة.</p></div>
    </section>
  </main>;
}