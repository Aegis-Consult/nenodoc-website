import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
const schema=z.object({id:z.string().uuid(),name:z.string().trim().min(1).max(160),institution:z.string().trim().min(1).max(200),role:z.string().trim().max(160),email:z.string().trim().email().max(254),interest:z.enum(['Archive intelligence','Correspondence','Compliance and regulation','Credit files','Knowledge API','Intelligence API']),message:z.string().trim().max(5000),website:z.string().max(0)});
export const submitInquiry=createServerFn({method:'POST'}).inputValidator(schema).handler(async({data})=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data.email.toLowerCase())))).map(x=>x.toString(16).padStart(2,'0')).join('');
 const {error}=await supabaseAdmin.rpc('save_demo_inquiry',{p_id:data.id,p_name:data.name,p_institution:data.institution,p_role:data.role,p_email:data.email,p_interest:data.interest,p_message:data.message,p_hash:hash});
 if(error){console.error('Inquiry save failed',error.code);return {ok:false,error:error.message.includes('rate_limit')?'Please wait an hour before sending another inquiry.':'Unable to save your request. Please try again.'};}
 return {ok:true,error:''};
});
export const listInquiries=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:identity,error:identityError}=await context.supabase.auth.getUser();
 if(identityError||identity.user?.email!=='yves.kamuronsi@nenodoc.com'||!identity.user.email_confirmed_at)throw new Error('Access restricted to the authorized Aegis account.');
 const {data,error}=await context.supabase.from('demo_inquiries').select('id,created_at,name,institution,role,email,interest,message').order('created_at',{ascending:false}).limit(200);
 if(error)throw new Error('Unable to load inquiries. Please retry.');return data;
});
