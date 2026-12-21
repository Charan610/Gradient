import {accountJson,accountsConfigured,callAccountGateway,validAccountOrigin} from '@/lib/account/server';
import {signupSchema,signinSchema,passwordSchema} from '@/lib/account/validation';
import {createServerSideClient} from '@/lib/supabase/server';
const isTransientAuthError=(error:{name?:string;status?:number})=>error.name==='AuthRetryableFetchError'||error.status===undefined||error.status>=500||error.status===429;
export async function POST(request:Request,{params}:{params:Promise<{action:string}>}){
 if(!validAccountOrigin(request))return accountJson({error:'Please submit this form from Gradient.'},403);
 const {action}=await params;
 if(!['signup','signin','signout','password'].includes(action))return accountJson({error:'Not found.'},404);
 if(!accountsConfigured())return accountJson({error:'Accounts are temporarily unavailable. You can still use a local workspace.'},503);
 try{
  const client=await createServerSideClient();if(!client)return accountJson({error:'Account service is unavailable.'},503);
  if(action==='signout'){const {error}=await client.auth.signOut({scope:'local'});return error?accountJson({error:'Could not sign out. Please try again.'},503):accountJson({success:true});}
  const source=await request.text();if(new TextEncoder().encode(source).length>4096)return accountJson({error:'Request is too large.'},413);
  let body:Record<string,unknown>;
  try{
   const rawBody:unknown=JSON.parse(source);
   if(rawBody===null||typeof rawBody!=='object'||Array.isArray(rawBody))return accountJson({error:'Invalid request payload.'},400);
   body=rawBody as Record<string,unknown>;
  }catch{return accountJson({error:'Invalid request payload.'},400);}
  const parsed=action==='signup'?signupSchema.safeParse(body):action==='signin'?signinSchema.safeParse(body):passwordSchema.safeParse(body.password);
  if(!parsed.success)return accountJson({error:parsed.error.issues[0].message},400);
  let verifiedOwner: {id:string; email?:string} | undefined;
  let payload:Record<string,unknown>;
  if(action==='password'){
   const {data:{user},error}=await client.auth.getUser();
   if(error){
    if(isTransientAuthError(error))return accountJson({error:'Could not reach the account service. Please try again.'},503);
    return accountJson({error:'Please sign in again.'},401);
   }
   if(!user)return accountJson({error:'Please sign in again.'},401);
   const {data:{session},error:sessionError}=await client.auth.getSession();
   if(sessionError){
    if(isTransientAuthError(sessionError))return accountJson({error:'Could not reach the account service. Please try again.'},503);
    return accountJson({error:'Please sign in again.'},401);
   }
   if(!session?.access_token)return accountJson({error:'Please sign in again.'},401);
   verifiedOwner=user;
   payload={action,password:parsed.data,accessToken:session.access_token};
  }else payload={action,...parsed.data as Record<string,unknown>};
  const response=await callAccountGateway(request,payload);
  const result=await response.json();
  if(!result||typeof result!=='object')return accountJson({error:'Could not reach the account service. Please try again.'},503);
  if(!response.ok){
   return accountJson({
    error:result.error||'Account request failed. Please try again.',
    ...(action==='password'&&result.reauthRequired?{reauthRequired:true}:{}),
    ...(action==='password'&&result.passwordSaved?{passwordSaved:true}:{}),
   },response.status);
  }
  if(action==='password'&&result.reauthRequired){
   return accountJson({
    account:result.account,
    reauthRequired:true,
    message:result.message||'Your password was saved, but your session could not be refreshed automatically. Please sign in with your username and new password.',
   });
  }
  // Older gateways confirm the password change without replacing the revoked session.
  if(verifiedOwner && result.success === true && !result.session){
   const recovery = () => accountJson({
    passwordSaved:true,
    reauthRequired:true,
    message:'Your password was saved. Sign in with your username and new password to continue.',
   });
   if(!verifiedOwner.email || typeof parsed.data !== 'string')return recovery();
   try{
    const {data,error}=await client.auth.signInWithPassword({
     email:verifiedOwner.email,
     password:parsed.data,
    });
    if(error || !data.session)return recovery();
    if(data.user?.id !== verifiedOwner.id){
     await client.auth.signOut({scope:'local'});
     return recovery();
    }
    return accountJson({success:true});
   }catch{return recovery();}
  }
  if(result.session){
   const {error}=await client.auth.setSession(result.session);
   if(error){
    if(action==='password'){
     return accountJson({
      error:'Your password was saved, but this browser could not save your refreshed sign-in. Please sign in with your username and new password.',
      passwordSaved:true,
      reauthRequired:true,
     },503);
    }
    return accountJson({error:'Could not save your sign-in. Please try again.'},503);
   }
  }
  // Provider tokens remain in HttpOnly cookies and are never returned to browser JS.
  if(action==='signin' && result.account && (result.profileRepairPending || result.account.hasPassword===false)){
   return accountJson({account:result.account,profileRepairPending:true});
  }
  return accountJson(result.account?{account:result.account}:{success:true});
 }catch{return accountJson({error:'Could not reach the account service. Please try again.'},503);}
}
