"use client";
import {useEffect,useRef,useState} from "react";
export function Goat(){
 const image=useRef<HTMLImageElement>(null);
 useEffect(()=>{
 const controller=new AbortController();
 let frames:string[]=[],index=-1;
 const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
 function draw(){
 if(!frames.length||!image.current)return;
 const n=still?0:Math.round(Math.min(1,Math.max(0,window.scrollY/(innerHeight*.78)))*(frames.length-1));
 if(index!==n){image.current.src=frames[n];index=n}
 }
 fetch("/nye-goat.json",{signal:controller.signal}).then(r=>r.json()).then(f=>{frames=f;draw()}).catch(()=>{});
 window.addEventListener("scroll",draw,{passive:true});
 return ()=>{controller.abort();window.removeEventListener("scroll",draw)};
 },[]);
 return <div className="goatArt"><img ref={image} alt="A red origami goat in a pool of light"/><small>Scroll to turn ↓</small></div>
}
const messages:Record<string,string>={
denied:"That passcode didn’t match. Check the capitalization on your invitation.",
limited:"Too many attempts. Please try again in ten minutes.",
closed:"RSVPs are closed for this evening.",
invalid:"Check your name, email, phone number and party size.",
offline:"We couldn’t reach the guest book. Please try again shortly.",
attending:"You’re on the list. Check your email for your private arrival instructions.",
pending:"Your place is saved. Your private arrival instructions are pending. If you have questions, contact The Rich Unkle directly.",
duplicate:"We already have an RSVP for that email. Please contact your host for changes.",
waitlisted:"You’re on the waitlist. We’ll reach out if room opens up."
};
export default function Form(){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState("");
 const code=useRef("");
 const done=["attending","waitlisted","pending","duplicate","closed"].includes(status);
 return <div className={open?"opened":""}>
 {!done&&<form key={String(open)} onSubmit={async e=>{
 e.preventDefault();if(busy)return;
 const fields=Object.fromEntries(new FormData(e.currentTarget));
 if(!open)code.current=String(fields.code);
 setBusy(true);setStatus("");
 try{
 const res=await fetch("/api/nye",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...fields,code:code.current,action:open?"register":"unlock"})});
 const result=await res.json();
 if(result.status==="open"){setOpen(true);requestAnimationFrame(()=>document.getElementById("firstGuest")?.focus())}
 else {setStatus(result.status||"offline");if(result.status==="denied")setOpen(false)}
 }catch{setStatus("offline")}finally{setBusy(false)}
 }}>
 {open?<>
 <label>First name<input id="firstGuest" autoComplete="given-name" name="first" required maxLength={60}/></label>
 <label>Last name<input autoComplete="family-name" name="last" required maxLength={60}/></label>
 <label>Email address<input type="email" autoComplete="email" name="email" required maxLength={254}/></label>
 <label>Phone number<input type="tel" autoComplete="tel" name="phone" required maxLength={28}/></label>
 <label>Guest count, including you<select name="count"><option value="1">1 · Just me</option><option value="2">2 · Me and a guest</option></select></label>
 <p>We’ll email arrival details privately to confirmed guests.</p></>:<label>Invitation passcode<input type="password" autoComplete="off" name="code" required maxLength={64}/></label>}
 <button className="btn" disabled={busy}>{busy?"One moment…":open?"Send my RSVP":"Open invitation"}</button>
 </form>}
 <p role="status">{messages[status]}</p>
 </div>
}