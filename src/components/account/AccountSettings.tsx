'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useAccount,accountRequest,AccountRequestError} from './AccountProvider';
import {passwordSchema} from '@/lib/account/validation';
import styles from './Account.module.scss';
import {RECOVERY_SESSION_KEY} from '@/lib/db/backup-tools';
export function AccountSettings(){
 const {account}=useAccount();const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');const [needsReauth,setNeedsReauth]=useState(false);
 if(!account)return <section className={styles.panel}><h2>Your account</h2><p>You’re using a local workspace on this device.</p><Link className="buttonSecondary" href="/sign-up">Create an account</Link></section>;
 let repairPending=false;
 try{
  repairPending=!account.hasPassword && sessionStorage.getItem('gradient_pending_profile')===account.id;
 }catch{
  // Leave the normal account controls available when storage is blocked.
 }
 return <section className={styles.panel}><h2>Signed in as {account.username}</h2><p>{repairPending?'Your password worked, but your profile update is pending. Sign in again later to retry.':account.hasPassword||needsReauth?'Your account is protected with a password.':'You’re using a password-free account. Add a password to sign in on another browser.'} Study progress stays on this device; use a JSON backup to move it.</p>
 {!account.hasPassword&&!needsReauth&&!repairPending&&<form onSubmit={async e=>{e.preventDefault();const result=passwordSchema.safeParse(password);if(!result.success){setError(result.error.issues[0].message);return;}setBusy(true);setError('');setNotice('');try{const response=await accountRequest('password',{password});if(response.reauthRequired){setPassword('');setNeedsReauth(true);setNotice(response.message||'Your password was saved, but your session could not be refreshed automatically. Please sign in with your username and new password.');setBusy(false);return;}window.location.reload();}catch(caught){const message=caught instanceof Error?caught.message:'Please try again.';if(caught instanceof AccountRequestError&&(caught.reauthRequired||caught.passwordSaved)){setPassword('');setNeedsReauth(true);}setError(message);setBusy(false);}}}><label htmlFor="add-account-password">Choose a password</label><input id="add-account-password" type="password" autoComplete="new-password" minLength={10} maxLength={72} required value={password} onChange={e=>setPassword(e.target.value)} disabled={busy}/><p>At least 10 characters. Email password recovery is not available.</p><button className="buttonPrimary" disabled={busy}>Save password</button></form>}
 {notice&&<p role="status">{notice}</p>}
 {error&&<p role="alert" className={styles.error}>{error}</p>}
 {needsReauth&&<Link className="buttonPrimary" href="/sign-in">Sign in</Link>}
 <button className="buttonSecondary" disabled={busy} onClick={async()=>{if(!account.hasPassword&&!needsReauth&&!repairPending&&!window.confirm('This account has no password. Signing out will prevent you from signing in again. Add a password first if you want to keep access. Sign out anyway?'))return;setBusy(true);setError('');try{await accountRequest('signout');try{sessionStorage.removeItem(RECOVERY_SESSION_KEY);sessionStorage.removeItem('gradient_pending_profile')}catch{}window.location.replace('/');}catch(caught){setError(caught instanceof Error?caught.message:'Please try again.');setBusy(false);}}}>Sign out</button></section>;
}
