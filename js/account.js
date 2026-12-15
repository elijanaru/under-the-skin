// Accounts and cloud sync: Sign in with Apple, Google or a 6-digit code by email (Supabase). No passwords.
// Local-first: the app works fully without an account; signing in only adds a private copy in the cloud.
import { SUPABASE_URL, SUPABASE_ANON_KEY, GOOGLE_WEB_CLIENT_ID, GOOGLE_IOS_CLIENT_ID, WEB_OAUTH } from './config.js';

// bundled inside the app (28 Nov 2026), so no outside server can swap the sign-in code
const LIB = '../vendor/supabase/supabase-2.119.2.mjs';
const TABLE = 'cycle_data';
let sb = null, ready = null, user = null, told; // told = the user id subscribers last heard about
const subs = new Set();
const tell = ev => { told = user?.id; subs.forEach(f => f(user, ev)); mailLangSync(); };
// 16 Dec 2026: the sign-in emails come in her app language. Only a fixed language code is saved in her account
// (user_metadata.lang); the Supabase email templates pick their wording from it and fall back to English.
const MAIL_LANGS = ['en', 'de', 'es', 'ko', 'ro'];
const mailLang = () => { const l = (document.documentElement.lang || 'en').slice(0, 2); return MAIL_LANGS.includes(l) ? l : 'en'; };
let langSent = '';
function mailLangSync() {
  const l = mailLang();
  if (!user || !sb || user.user_metadata?.lang === l || langSent === user.id + l) return;
  langSent = user.id + l;
  sb.auth.updateUser({ data: { lang: l } }).catch(() => {});
}

export const configured = () => !!(SUPABASE_URL && SUPABASE_ANON_KEY);
export const currentUser = () => user;
export function onUser(f) { subs.add(f); return () => subs.delete(f); }
// In the store apps Apple/Google use their own native sign-in sheets (Google blocks sign-in inside app web views)
// and hand us an ID token; email links open the public website.
const NATIVE = !!window.Capacitor?.isNativePlatform?.();
const OS = window.Capacitor?.getPlatform?.();
const SL = () => window.Capacitor?.Plugins?.SocialLogin;
// Apple: iPhone only (Android would need a server redirect). Google: once its client IDs are in config.js.
// On the website: only once the Google client secret / Apple Services ID are in Supabase (WEB_OAUTH in config.js).
export const oauthOK = p => (!NATIVE && WEB_OAUTH.includes(p)) || (!!SL() && (p === 'apple' ? OS === 'ios' : !!(OS === 'ios' ? GOOGLE_IOS_CLIENT_ID : GOOGLE_WEB_CLIENT_ID)));
const redirect = () => (NATIVE ? 'https://elijanaru.github.io/under-the-skin/' : location.origin + location.pathname);

// The library is only fetched when someone has (or wants) an account, so the app stays light.
function client() {
  if (!configured()) return Promise.reject(new Error('Accounts are not open yet.'));
  if (!ready) ready = import(LIB).then(async ({ createClient }) => {
    sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true, storageKey: 'uts.auth' },
      // no call may hang forever (5 Dec 2026): after 20 s it gives up and she sees "No connection right now"
      global: { fetch: (u, o = {}) => fetch(u, o.signal ? o : { ...o, signal: AbortSignal.timeout(20000) }) } });
    // subscribe before awaiting anything: the ?code= exchange fires SIGNED_IN / PASSWORD_RECOVERY on a timer
    // right after init, and a later subscription would miss it (password reset would never open)
    sb.auth.onAuthStateChange((ev, s) => {
      user = s?.user || null;
      if (told !== user?.id || ev === 'PASSWORD_RECOVERY') tell(ev);
    });
    const { data } = await sb.auth.getSession();
    user = data.session?.user || null;
    // drop the one-time ?code= from the address bar after an Apple/Google return
    if (new URLSearchParams(location.search).has('code')) history.replaceState(null, '', location.pathname + location.hash);
    return sb;
  }).catch(e => { ready = null; throw e; }); // offline on first try: let a later attempt load the library again
  return ready;
}

// Start quietly on open if this device has signed in before, or is coming back from Apple/Google.
export function boot() {
  if (!configured()) return Promise.resolve(null);
  let had = false; try { had = !!localStorage.getItem('uts.auth'); } catch {}
  const back = new URLSearchParams(location.search).has('code');
  if (!had && !back) return Promise.resolve(null);
  return client().then(() => { if (user && told !== user.id) tell('BOOT'); return user; }).catch(() => null);
}

const fail = error => { if (error) throw new Error(nice(error.message)); };
function nice(m = '') {
  if (/invalid login/i.test(m)) return 'Email or password is not right.';
  if (/password.*(6|characters)/i.test(m)) return 'Choose a password with at least 8 characters.';
  if (/email not confirmed/i.test(m)) return 'Please confirm your email first. Check your inbox.';
  if (/rate limit/i.test(m)) return 'Too many tries. Wait a minute and try again.';
  if (/token.*(expired|invalid)|otp.*(expired|invalid)/i.test(m)) return 'That code is not right or has expired. Send a new one.';
  if (/signups not allowed|email.*(disabled|not enabled)/i.test(m)) return 'Email sign-in isn’t available right now. Use Apple or Google.';
  if (/fetch|network|load failed|offline|timed? ?out|abort/i.test(m)) return 'No connection right now. Try again in a moment.';
  // anything else stays out of sight (4 Dec 2026, her ask: no backend or error text ever shows in the app)
  return 'That didn’t go through. Try again in a moment.';
}

// What went wrong in the Apple/Google sheet, in her words (null = she closed it herself, say nothing)
function loginWhy(provider, e) {
  const m = String(e?.message || ''), code = String(e?.code || ''), n = (m.match(/error (-?\d+)/) || [])[1] || '';
  if (/cancel/i.test(m + code) || n === '1001' || n === '-5') return null;
  if (provider === 'apple') {
    if (n === '1000' || n === '1004') return `Apple couldn’t sign you in on this iPhone. Open Settings, check you’re signed in with your Apple Account and two-factor is on, then try again. Or use your email below.`;
    if (n) return `Apple sign-in didn’t finish. Try again, or use your email below.`;
  }
  return 'Sign-in didn’t finish. Try again, or use your email below.';
}
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
let slReady = null;
function slInit() {
  const P = SL();
  if (!slReady) slReady = P.initialize({
    ...(OS === 'ios' ? { apple: { clientId: 'com.elijanaru.undertheskin' } } : {}),
    ...(GOOGLE_WEB_CLIENT_ID ? { google: { webClientId: GOOGLE_WEB_CLIENT_ID, iOSClientId: GOOGLE_IOS_CLIENT_ID || undefined, iOSServerClientId: GOOGLE_WEB_CLIENT_ID, mode: 'online' } } : {}),
  }).catch(e => { slReady = null; throw e; });
  return slReady;
}
// Get everything ready while she reads the sign-in screen, so after the Apple/Google sheet closes she is in at once
export function warm() {
  if (!configured()) return;
  client().catch(() => {});
  if (NATIVE && SL()) slInit().catch(() => {});
}
let given = '';
export const givenName = () => given;
async function nativeProvider(provider) {
  const P = SL();
  await slInit();
  // the provider signs the hashed nonce into its token; the server checks it against the raw one
  const raw = hex(crypto.getRandomValues(new Uint8Array(16)));
  const nonce = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)));
  let res;
  // Apple: no scopes passed, so the plugin asks for Apple's own full name + email (a made-up 'name' scope can break a first sign-in)
  try { res = await P.login({ provider, options: provider === 'apple' ? { nonce } : { scopes: ['email', 'profile'], nonce } }); }
  catch (e) { const why = loginWhy(provider, e); if (!why) return; throw new Error(why); }
  // her first name as Apple or Google hands it over (Apple only the very first time): it fills the name she didn't type
  given = String(res?.result?.profile?.givenName || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 24);
  const token = res?.result?.idToken;
  if (!token) throw new Error(`${provider === 'apple' ? 'Apple' : 'Google'} didn’t send a sign-in back. Try again, or use your email below.`);
  const c = await client();
  const { error } = await c.auth.signInWithIdToken({ provider, token, nonce: raw });
  if (error) {
    try { localStorage.setItem('uts.authErr', `${new Date().toISOString()} ${provider} ${error.status || ''} ${error.code || ''} ${error.message || ''}`.slice(0, 300)); } catch {}
    throw new Error(/^(That didn’t go through)/.test(nice(error.message)) ? 'Sign-in didn’t go through. Try again, or use your email below.' : nice(error.message));
  }
}

export async function withProvider(provider) {
  if (NATIVE) return nativeProvider(provider);
  const c = await client();
  const { error } = await c.auth.signInWithOAuth({ provider, options: { redirectTo: redirect() } });
  fail(error); // the page now leaves for Apple/Google and comes back signed in
}
// Email code: one flow for new and returning women. A 6-digit code arrives by email; entering it signs in
// (and creates the account the first time). The email can also carry a link that does the same.
export async function sendEmailCode(email) {
  const c = await client();
  const { error } = await c.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: redirect(), data: { lang: mailLang() } } });
  fail(error);
}
export async function verifyEmailCode(email, token) {
  const c = await client();
  const { error } = await c.auth.verifyOtp({ email, token, type: 'email' });
  fail(error);
}
// 9 Dec 2026 (abuse check): the unused email + password sign-up, sign-in and reset were removed. Sign-in is by email code,
// Apple or Google only, so nothing here can tell a stranger which emails have an account.
export async function setPassword(password) {
  const c = await client();
  const { error } = await c.auth.updateUser({ password });
  fail(error);
}
// supabase keeps the session when the sign-out request fails (offline), so report it instead of pretending
export async function signOut() { const c = await client(); const { error } = await c.auth.signOut(); fail(error); user = null; told = undefined; }
// sign out on this phone only (works offline); if even that fails, the stored login is removed so it never comes back
export async function signOutLocal() { const c = await client().catch(() => null); const r = c ? await c.auth.signOut({ scope: 'local' }).catch(e => ({ error: e })) : { error: 1 };
  if (r?.error) { try { localStorage.removeItem('uts.auth'); } catch {} } user = null; told = undefined; }
// Removes the account and, through the cascade, every byte of cloud data. The copy on this phone stays.
export async function deleteAccount() {
  const c = await client();
  const { error } = await c.rpc('delete_my_account');
  fail(error);
  const r = await c.auth.signOut({ scope: 'local' }).catch(e => ({ error: e }));
  if (r?.error) { try { localStorage.removeItem('uts.auth'); } catch {} } // the login is gone; never restore it on the next open
  user = null; told = undefined;
}

// only the time of the last save (a few bytes): the whole copy is downloaded only when another device changed it
export async function pullMeta() {
  if (!user) return null;
  const c = await client();
  const { data, error } = await c.from(TABLE).select('updated_at').eq('user_id', user.id).maybeSingle();
  fail(error);
  return data;
}
export async function pull() {
  if (!user) return null;
  const c = await client();
  const { data, error } = await c.from(TABLE).select('data, updated_at').eq('user_id', user.id).maybeSingle();
  fail(error);
  return data;
}
export async function push(state) {
  if (!user || !state) return;
  const c = await client();
  // Apple Health numbers (state.hk) stay on the phone: never uploaded (App Review 5.1.3); they are read again from Health on a new phone
  const { hk, ...data } = state;
  const { error } = await c.from(TABLE).upsert({ user_id: user.id, data, updated_at: state.updatedAt || Date.now() });
  fail(error);
}
