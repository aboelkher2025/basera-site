/* The signed-in session, shared by the learner portal (portal.js) and the control panel (admin/core.js).
   One sign-in serves both pages: the session is kept in this browser under one key, and a change in one tab
   reaches the others through the storage event. The backend address and its public key come from config.js.
   The key is public by design; row-level security in the database is what protects the data. */
window.BASERA_SESSION = (function(){
  "use strict";

  // ------------------------------------------------------------
  // Variables
  // ------------------------------------------------------------
  var BACKEND = (window.BASERA_CONFIG || {}).backend || {};
  var URL = BACKEND.url, KEY = BACKEND.key;
  var STORE = "basera_session";
  var TIMEOUT_MS = 20000;
  var current = parse(read());

  // ------------------------------------------------------------
  // Text
  // ------------------------------------------------------------
  function esc(s){
    return String(s == null ? "" : s)
      .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
      .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  }
  // A link with a broken %-escape must open the default page, not an error screen.
  function dec(s){ try { return decodeURIComponent(s); } catch(e){ return s; } }

  // ------------------------------------------------------------
  // The stored session
  // ------------------------------------------------------------
  function read(){ try { return localStorage.getItem(STORE); } catch(e){ return null; } }
  function parse(text){ try { return JSON.parse(text || "null"); } catch(e){ return null; } }
  function get(){ return current; }
  function save(s){
    current = s || null;
    if (current) localStorage.setItem(STORE, JSON.stringify(current));
    else localStorage.removeItem(STORE);
  }
  // Another tab changed the session: take its value without writing it back.
  function adopt(text){ current = parse(text); }
  function signedIn(){ return !!(current && current.access_token); }
  // Whose account this is, read from the access token. A session that came from an invitation
  // or a reset link has a token but no user object, and a company lead, a trainer or staff may
  // read other people's rows, so every "my" request names this id.
  function userId(){
    try {
      if (!current) return "";
      var part = String(current.access_token).split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return String(JSON.parse(atob(part + "===".slice((part.length + 3) % 4))).sub || "");
    } catch (e) { return String((current && current.user && current.user.id) || ""); }
  }

  // ------------------------------------------------------------
  // Requests
  // ------------------------------------------------------------
  function publicHeaders(){ return { "apikey": KEY, "Content-Type": "application/json" }; }
  function headers(){
    var h = publicHeaders();
    h["Authorization"] = "Bearer " + (signedIn() ? current.access_token : KEY);
    return h;
  }
  // Every request is abandoned after 20 seconds, so no screen waits forever on a stalled connection,
  // and a lost connection is reported in plain words (err.offline tells the page which message to show).
  async function fetchT(url, opts){
    var stop = new AbortController(), timer = setTimeout(function(){ stop.abort(); }, TIMEOUT_MS);
    try { return await fetch(url, Object.assign({ signal: stop.signal }, opts || {})); }
    catch (e) { var off = new TypeError("Could not reach the server. Check your connection and try again."); off.offline = true; throw off; }
    finally { clearTimeout(timer); }
  }
  // Sign in, sign up, resend, recover. The error carries the server's status and code.
  async function auth(endpoint, body, fallback){
    var r = await fetchT(URL + "/auth/v1/" + endpoint, { method: "POST", headers: publicHeaders(), body: JSON.stringify(body) });
    var data = await r.json().catch(function(){ return {}; });
    if (!r.ok) {
      var e = new Error(data.error_description || data.msg || data.message || fallback || "auth error");
      e.status = r.status; e.code = data.error_code || data.code || "";
      throw e;
    }
    return data;
  }
  async function refresh(){
    if (!current || !current.refresh_token) return false;
    var r = await fetchT(URL + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST", headers: publicHeaders(), body: JSON.stringify({ refresh_token: current.refresh_token })
    });
    if (!r.ok) { save(null); return false; }
    save(await r.json());
    return true;
  }
  // Signing out ends the session on the server as well, so a copied token stops working.
  function signOut(){
    if (signedIn()) fetchT(URL + "/auth/v1/logout?scope=local", { method: "POST", headers: headers() }).catch(function(){});
    save(null);
  }

  return {
    url: URL, STORE: STORE,
    esc: esc, dec: dec,
    get: get, save: save, adopt: adopt, signedIn: signedIn, userId: userId,
    headers: headers, fetchT: fetchT, auth: auth, refresh: refresh, signOut: signOut
  };
})();
