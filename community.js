import {authConfig} from './auth-config.js?v=4';
let clientPromise;
export function getClient(){return clientPromise??=(async()=>{const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.95.3');return createClient(authConfig.url,authConfig.publishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})})()}
export async function memberTotals(){try{const client=await getClient();const {data,error}=await client.from('minute_read_totals').select('article_id,member_reads').order('member_reads',{ascending:false}).limit(30);if(error)throw error;return data||[]}catch{return []}}
export async function approvedComments(id){const client=await getClient();return client.from('minute_comments').select('id,nickname,body,created_at').eq('article_id',id).order('created_at',{ascending:false}).limit(30)}
export async function submitComment(id,nickname,body){const client=await getClient();const {data}=await client.auth.getSession();if(!data?.session)throw Error('Login required');return client.from('minute_comments').insert({article_id:id,nickname,body})}
export async function recordRead(id){try{const c=await getClient();const {data}=await c.auth.getSession();if(!data?.session)return;const {error}=await c.from('minute_member_reads').insert({article_id:id});if(error&&error.code!=='23505')return}catch{}}
