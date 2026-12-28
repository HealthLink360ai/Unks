import {NextResponse} from "next/server";
import {clean,hashToken,isEmail,supabase} from "@/lib/store";
import {sendNye} from "@/lib/email";
const reply=(status:string)=>NextResponse.json({status},{headers:{"Cache-Control":"no-store"}});
export async function POST(req:Request){
 if(!req.headers.get("content-type")?.startsWith("application/json"))return reply("invalid");
 const b=await req.json().catch(()=>null);
 const db=supabase();
 if(!db)return reply("offline");
 if(!b||typeof b.code!=="string"||!b.code||b.code.length>64)return reply("denied");
 const first=clean(b.first,60),last=clean(b.last,60),phone=clean(b.phone,28),email=clean(b.email,254).toLowerCase(),count=Number(b.count);
 const register=b.action==="register";
 if(register&&(!first||!last||!isEmail(email)||!/^\+?[0-9 ().-]+$/.test(phone)||!/^\d{10,15}$/.test(phone.replace(/\D/g,""))||![1,2].includes(count)))return reply("invalid");
 const ip=req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-real-ip")||"unknown";
 const {data,error}=await db.rpc("nye_reply",{code:b.code,client_id:hashToken(ip),party:register?{first,last,email,phone,count}:null});
 if(error||!data)return reply("offline");
 if(!["attending","waitlisted"].includes(data.status))return reply(data.status);
 const confirmed=data.status==="attending";
 try{
  if((!confirmed||data.instructions)&&await sendNye(email,first,count,data.instructions)){
   if(confirmed)await db.from("registrations").update({instructions_sent_at:new Date().toISOString()}).eq("id",data.id);
   return reply(data.status);
  }
 }catch{console.error("NYE email pending",data.id)}
 return reply(confirmed?"pending":"waitlisted");
}
