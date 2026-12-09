/* AFG multi-page front end. No records are stored locally or fabricated.
   Set the API URLs below only after deploying a secure backend. */
"use strict";

const AFG_CONFIG = Object.freeze({
  applicationEndpoint: "",       // POST /applications
  trackingEndpoint: "",          // POST /applications/status
  verificationEndpoint: "",      // POST /beneficiaries/verify
  timeoutMs: 15000
});

const AFRICAN_COUNTRIES = [
["Algeria","+213"],["Angola","+244"],["Benin","+229"],["Botswana","+267"],["Burkina Faso","+226"],["Burundi","+257"],["Cabo Verde","+238"],["Cameroon","+237"],["Central African Republic","+236"],["Chad","+235"],["Comoros","+269"],["Congo (Republic)","+242"],["Congo (DRC)","+243"],["Côte d’Ivoire","+225"],["Djibouti","+253"],["Egypt","+20"],["Equatorial Guinea","+240"],["Eritrea","+291"],["Eswatini","+268"],["Ethiopia","+251"],["Gabon","+241"],["Gambia","+220"],["Ghana","+233"],["Guinea","+224"],["Guinea-Bissau","+245"],["Kenya","+254"],["Lesotho","+266"],["Liberia","+231"],["Libya","+218"],["Madagascar","+261"],["Malawi","+265"],["Mali","+223"],["Mauritania","+222"],["Mauritius","+230"],["Morocco","+212"],["Mozambique","+258"],["Namibia","+264"],["Niger","+227"],["Nigeria","+234"],["Rwanda","+250"],["São Tomé and Príncipe","+239"],["Senegal","+221"],["Seychelles","+248"],["Sierra Leone","+232"],["Somalia","+252"],["South Africa","+27"],["South Sudan","+211"],["Sudan","+249"],["Tanzania","+255"],["Togo","+228"],["Tunisia","+216"],["Uganda","+256"],["Zambia","+260"],["Zimbabwe","+263"]
];

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

function initNavigation(){
  const toggle=$(".menu-toggle"),nav=$("#main-nav");
  if(!toggle||!nav)return;
  const close=()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","Open menu");};
  toggle.addEventListener("click",()=>{const open=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close menu":"Open menu");nav.classList.toggle("open",open);});
  $$("a",nav).forEach(a=>a.addEventListener("click",close));
  document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
  document.addEventListener("click",e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))close();});
}

function initCountryControls(){
  const country=$("#country"),dial=$("#dialCode");
  if(!country||!dial)return;
  AFRICAN_COUNTRIES.forEach(([name,code])=>{country.add(new Option(name,name));const opt=new Option(`${code}  ${name}`,code);opt.dataset.country=name;dial.add(opt);});
  country.addEventListener("change",()=>{const match=AFRICAN_COUNTRIES.find(([name])=>name===country.value);if(match)dial.value=match[1];});
  dial.addEventListener("change",()=>{const selected=dial.selectedOptions[0];if(selected?.dataset.country)country.value=selected.dataset.country;});
}

function initFaq(){
  $$(".faq-question").forEach(button=>button.addEventListener("click",()=>{
    const expanded=button.getAttribute("aria-expanded")==="true";
    button.setAttribute("aria-expanded",String(!expanded));
    const answer=button.nextElementSibling;
    if(answer)answer.hidden=expanded;
  }));
}

function message(el,text,type="info"){
  if(!el)return;el.textContent=text;el.className=`form-message ${type}`;el.hidden=false;
}
function clearError(field){
  const box=field.closest(".field");if(!box)return;
  const hint=$(".field-error",box);if(hint)hint.textContent="";
  field.removeAttribute("aria-invalid");
}
function fieldError(field,text){
  const box=field.closest(".field");if(!box)return;
  const hint=$(".field-error",box);if(hint)hint.textContent=text;
  field.setAttribute("aria-invalid","true");
}
function validateApplication(form){
  let valid=true;
  $$("[required]",form).forEach(field=>{
    clearError(field);let error="";
    if(field.type==="checkbox"){if(!field.checked)error="Please provide your consent to continue.";}
    else if(!String(field.value||"").trim())error="This field is required.";
    else if(field.type==="email"&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(field.value.trim()))error="Enter a valid email address.";
    else if(field.name==="fullName"&&field.value.trim().length<2)error="Please enter your full name.";
    else if(field.name==="dateOfBirth"){
      const date=new Date(`${field.value}T00:00:00`),today=new Date();today.setHours(0,0,0,0);
      if(Number.isNaN(date.getTime())||date>=today)error="Enter a valid date in the past.";
    }else if(field.name==="phone"&&!/^[0-9\s()+.-]{7,20}$/.test(field.value.trim()))error="Enter a valid phone number (7–20 characters).";
    else if(field.name==="description"&&field.value.trim().length<30)error="Please provide at least 30 characters.";
    if(error){fieldError(field,error);valid=false;}
  });
  return valid;
}
async function sendJson(url,payload){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),AFG_CONFIG.timeoutMs);
  try{
    const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},credentials:"omit",cache:"no-store",body:JSON.stringify(payload),signal:controller.signal});
    const result=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(result.message||`Request failed (${response.status}).`);
    return result;
  }finally{clearTimeout(timer);}
}

function initApplication(){
  const form=$("#application-form");if(!form)return;
  const feedback=$("#form-message"),description=$("#description"),count=$("#char-count"),submit=$("#submit-application");
  form.addEventListener("input",e=>{if(e.target.matches("input,select,textarea"))clearError(e.target);});
  description?.addEventListener("input",()=>{if(count)count.textContent=`${description.value.length} / 1,200`;});
  form.addEventListener("submit",async e=>{
    e.preventDefault();feedback.hidden=true;
    if(!validateApplication(form)){message(feedback,"Please review the highlighted fields and correct the errors before submitting.","error");$("[aria-invalid=true]",form)?.focus();return;}
    if(!AFG_CONFIG.applicationEndpoint){message(feedback,"The application service is not connected. Your information has NOT been submitted or saved. Please use the foundation’s verified official contact channels once published.","info");return;}
    const payload=Object.fromEntries(new FormData(form).entries());
    delete payload.consent;payload.phone=`${payload.dialCode} ${payload.phone}`.trim();delete payload.dialCode;
    submit.disabled=true;submit.textContent="Submitting securely…";
    try{
      const result=await sendJson(AFG_CONFIG.applicationEndpoint,payload);
      if(result.reference){message(feedback,`Your enquiry was received. Reference: ${result.reference}. Keep this reference for future tracking.`,"success");form.reset();if(count)count.textContent="0 / 1,200";}
      else message(feedback,"The server responded without an application reference. Contact support to confirm receipt.","info");
    }catch(err){message(feedback,err.name==="AbortError"?"The request timed out. Please try again later.":(err.message||"Unable to submit. Please try again later."),"error");}
    finally{submit.disabled=false;submit.innerHTML="Submit expression of interest <span>→</span>";}
  });
}

function initTracking(){
  const form=$("#tracking-form"),feedback=$("#tracking-message");
  if(form)form.addEventListener("submit",async e=>{
    e.preventDefault();feedback.hidden=true;
    const reference=$("#tracking-reference").value.trim();
    if(!reference){message(feedback,"Enter your application reference number.","error");return;}
    if(!AFG_CONFIG.trackingEndpoint){message(feedback,"Application tracking is not connected. No records were searched. Please contact the foundation through a verified support channel when available.","info");return;}
    try{const result=await sendJson(AFG_CONFIG.trackingEndpoint,{reference});message(feedback,result.message||`Current status: ${result.status||"No status returned"}.`,"success");}
    catch(err){message(feedback,err.message||"Unable to retrieve application status.","error");}
  });
  $("#verify-button")?.addEventListener("click",async()=>{
    const target=$("#verification-message");
    if(!AFG_CONFIG.verificationEndpoint){message(target,"Beneficiary verification is not connected. This website cannot confirm whether an individual is a beneficiary.","info");return;}
    message(target,"The verification endpoint is configured. A secure identity verification flow must be implemented before this action can be enabled.","info");
  });
}

function init(){
  initNavigation();initCountryControls();initFaq();initApplication();initTracking();
  $$("[data-year]").forEach(el=>el.textContent=new Date().getFullYear());
  const dob=$("#dob");if(dob)dob.max=new Date().toISOString().slice(0,10);
}
document.addEventListener("DOMContentLoaded",init);
