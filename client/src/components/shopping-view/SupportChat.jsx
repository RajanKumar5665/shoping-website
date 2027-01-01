import { useEffect, useRef, useState } from "react";
import { ArrowUp, MessageCircle, MoveUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../ui/dialog";
import { supportReply } from "@/lib/supportReply";

export default function SupportChat({ inlineOnMobile = false }) {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState("en");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const log = useRef(null);
  const hi = language === "hi";

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, open]);

  function send(question) {
    const value = question.trim();
    if (!value) return;
    const reply = supportReply(value, language, messages.at(-1)?.awaitingProduct);
    setMessages(previous => [...previous, { question: value, ...reply }]);
    setDraft("");
  }

  const suggestions = hi ? ["Mera order kahan hai?", "Product khojein", "Return kaise karein?"] : ["Track my order", "Find a product", "Returns & refunds"];

  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild>
      <button className={(inlineOnMobile ? "mx-4 my-3 self-end sm:fixed" : "fixed") + " bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-[#52172a] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#70283f]"}>
        <MessageCircle size={18} aria-hidden="true" /> Chat with us
      </button>
    </DialogTrigger>
    <DialogContent aria-describedby={undefined} className="left-auto right-3 top-auto bottom-3 flex h-[min(36rem,90dvh)] w-[min(24rem,calc(100vw-1.5rem))] translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-2xl border-stone-200 bg-white p-0 text-stone-800 sm:right-5 sm:bottom-5 sm:rounded-2xl">
      <header className="border-b bg-[#faf3f1] px-5 py-4">
        <p className="mb-1 text-xs font-medium text-[#795563]">Rajan Shopping</p>
        <DialogTitle className="font-serif text-2xl font-normal text-[#52172a]">Shopping assistant</DialogTitle>
        <select aria-label="Chat language" className="mt-2 rounded-md border bg-white px-2 py-1 text-xs" value={language} onChange={event => setLanguage(event.target.value)}>
          <option value="en">English</option><option value="hi">Hinglish</option>
        </select>
      </header>
      <div ref={log} role="log" aria-label="Support conversation" aria-live="polite" className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 text-sm leading-relaxed">
        <p className="w-fit rounded-2xl rounded-bl-sm bg-stone-100 px-3 py-2">{hi ? "Namaste! Aaj shopping mein kaise madad karun?" : "Hi! What can I help you with today?"}</p>
        {messages.map(({ question, text, links }, index) => <div key={index} className="space-y-3">
          <p className="ml-auto w-fit max-w-[90%] break-words rounded-2xl rounded-br-sm bg-[#52172a] px-3 py-2 text-white">{question}</p>
          <div className="mr-3 rounded-2xl rounded-bl-sm bg-stone-100 px-3 py-3">
            <p>{text}</p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-2 text-xs font-semibold text-[#67273d]">
              {links.map(([label, href]) => {
                const content = <>{label}<MoveUpRight size={12} aria-hidden="true"/></>;
                const style = "inline-flex items-center gap-1 underline underline-offset-2";
                return href.startsWith("/shop/") ? <Link key={href} to={href} className={style} onClick={() => setOpen(false)}>{content}</Link> : <a key={href} href={href} className={style}>{content}</a>;
              })}
            </div>
          </div>
        </div>)}
      </div>
      <div className="flex flex-wrap gap-1.5 px-4 pb-3">
        {suggestions.map(label => <button key={label} onClick={() => send(label)} className="rounded-full border border-[#ddc8ce] px-2.5 py-1 text-xs text-[#52172a] hover:bg-rose-50">{label}</button>)}
      </div>
      <form className="flex items-center gap-2 border-t p-3" onSubmit={event => { event.preventDefault(); send(draft); }}>
        <input aria-label="Your question" maxLength={500} className="min-w-0 flex-1 rounded-full border px-4 py-2 text-base" placeholder={hi ? "Apna sawaal likhein…" : "Ask a question…"} value={draft} onChange={event => setDraft(event.target.value)} />
        <button aria-label="Send message" disabled={!draft.trim()} className="grid size-10 place-items-center rounded-full bg-[#52172a] text-white disabled:opacity-40"><ArrowUp size={18}/></button>
      </form>
    </DialogContent>
  </Dialog>;
}
