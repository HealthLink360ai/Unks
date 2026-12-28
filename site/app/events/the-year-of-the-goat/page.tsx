import "./goat.css";
import Form, {Goat} from "./Form";
export const metadata={title:"The Year of the Goat",robots:{index:false,follow:false}};
export default function Page(){return <main id="main" className="page goat"><div className="goatSpread"><Goat/>
<section className="nye-card" style={{background:"#fbf8ef",color:"#173728",width:"min(92%,590px)",margin:"36px auto",padding:"clamp(22px,5vw,54px)",textAlign:"center",border:"1px solid #bc9e65"}}>
<p className="nye-kicker">UNK’S · By invitation only</p>
<h1 style={{fontSize:"clamp(38px,6vw,64px)",lineHeight:1.04,margin:"16px 0"}}>The Year of the Goat</h1>
<p className="nye-date">New Year’s Eve · December 31, 2026</p>
<Form/></section></div></main>}
