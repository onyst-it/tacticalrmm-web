import axios from "axios";

let logout;
export const signOut = () => logout();

// A stored token is only a candidate. Never mount a protected view on its own
// assurance, or use a dashboard-data request to test it.
export function installSession(router, auth, baseURL) {
  const client = axios.create({
    baseURL,
    withCredentials: true,
    timeout: 10000,
  });
  const screen = document.getElementById("session-screen");
  const [retry, exit] = screen.querySelectorAll("button");
  const login = { name: "Login", replace: true };
  const loginURL = router.resolve(login).href;
  let active = false;
  let pending;
  let timer;
  let expiryTimer;
  let leaving = false;
  // Share only the deadline between tabs. Live-status polls can renew Knox,
  // but they are not an operator using the console.
  const deadlineKey = "dashboard_deadline";
  let deadline = auth.token
    ? Number(localStorage.getItem(deadlineKey)) || Infinity
    : Infinity;
  let interacted = false;
  let generation = 0;

  function cover(offline = false) {
    document.documentElement.dataset.sessionCover = offline
      ? "offline"
      : "checking";
    screen.hidden = false;
    screen.firstElementChild.textContent = offline
      ? "Unable to verify your session."
      : "Checking session…";
    retry.hidden = exit.hidden = !offline;
  }

  function uncover() {
    if (leaving) return;
    screen.hidden = true;
    delete document.documentElement.dataset.sessionCover;
  }

  // A full document replacement also destroys detached dialogs, sockets,
  // in-memory stores and pending responses from the previous account.
  function leave() {
    if (leaving) return false;
    leaving = true;
    clearTimeout(timer);
    clearTimeout(expiryTimer);
    cover();
    auth.clearSession();
    window.location.replace(loginURL);
    return false;
  }

  logout = async () => {
    if (leaving) return;
    leaving = true;
    clearTimeout(timer);
    clearTimeout(expiryTimer);
    cover();
    try {
      await auth.logout();
    } finally {
      window.location.replace(loginURL);
    }
  };
  exit.onclick = logout;
  retry.onclick = () => window.location.reload();

  for (const type of ["pointerdown", "keydown", "wheel"]) {
    document.addEventListener(
      type,
      (event) => {
        if (!event.isTrusted || !active || leaving || !screen.hidden) return;
        if (Date.now() >= deadline) {
          event.stopImmediatePropagation();
          event.preventDefault();
          void logout();
        } else interacted = true;
      },
      { capture: true, passive: false },
    );
  }

  function invalidateSnapshot() {
    if (!active && !pending) return;
    generation++;
    cover();
  }

  // A slow or failed network check must never postpone the expiry timer.
  function armExpiry() {
    clearTimeout(expiryTimer);
    if (leaving || !active || !Number.isFinite(deadline)) return;
    expiryTimer = setTimeout(
      () => {
        if (Date.now() >= deadline) return logout();
        armExpiry();
      },
      Math.min(2147483647, Math.max(0, deadline - Date.now())),
    );
  }

  function schedule() {
    clearTimeout(timer);
    armExpiry();
    if (leaving || !active || document.hidden) return;
    timer = setTimeout(() => {
      if (!document.hidden) check();
    }, 60000);
  }

  function check() {
    const token = auth.token;
    if (leaving || !token) return Promise.resolve(false);
    if (Date.now() >= deadline) {
      void logout();
      return Promise.resolve(false);
    }
    if (pending?.token === token && pending.generation === generation)
      return pending.promise;
    const attempt = { token, generation };
    pending = attempt;
    const start = Date.now();
    attempt.promise = (async () => {
      try {
        const { data } = await client.get("/accounts/session/", {
          params: { _: start },
          headers: { Authorization: "Token " + token },
        });
        if (leaving || token !== auth.token) return false;
        if (generation !== attempt.generation) return check();
        // HTML returned by an upstream sign-in page is not a valid session.
        if (
          data?.authenticated !== true ||
          !(
            data.expires_in === null ||
            (Number.isSafeInteger(data.expires_in) && data.expires_in > 0)
          )
        ) {
          auth.clearSession();
          return false;
        }
        if (Date.now() >= deadline) {
          void logout();
          return false;
        }
        const serverDeadline =
          data.expires_in === null ? Infinity : start + data.expires_in * 1000;
        deadline = interacted
          ? serverDeadline
          : Math.min(deadline, serverDeadline);
        interacted = false;
        if (deadline <= Date.now()) {
          auth.clearSession();
          return false;
        }
        if (Number.isFinite(deadline))
          localStorage.setItem(deadlineKey, String(deadline));
        if (!document.hidden) uncover();
        schedule();
        return true;
      } catch (error) {
        if (leaving || token !== auth.token) return false;
        if (generation !== attempt.generation) return check();
        if ([401, 403].includes(error.response?.status)) {
          auth.clearSession();
          return false;
        }
        // Keep the application covered during a transient network failure.
        cover(true);
        return null;
      } finally {
        if (pending === attempt) pending = undefined;
      }
    })().then((result) => {
      if (result === false && active && !leaving) leave();
      return result;
    });
    return attempt.promise;
  }

  router.beforeEach(async (to) => {
    if (!to.meta.requireAuth && !to.meta.requiresVisitor) return true;
    if (leaving) return false;
    const valid = auth.token ? await check() : false;
    if (valid === null || leaving) return false;
    if (!valid) {
      if (active) return leave();
      deadline = Infinity;
      interacted = false;
      uncover();
      if (to.meta.requiresVisitor) return true;
      auth.next = to.fullPath;
      return login;
    }
    if (to.meta.requiresVisitor) return { name: "Dashboard", replace: true };
    active = true;
    if (document.hidden) cover();
    schedule();
    return true;
  });

  function resume() {
    if (!active || leaving || document.hidden) return;
    if (!auth.token) return leave();
    if (auth.token !== localStorage.getItem("access_token")) {
      leaving = true;
      cover();
      window.location.reload();
      return;
    }
    if (Date.now() >= deadline) return logout();
    cover();
    check();
  }
  document.addEventListener("visibilitychange", () =>
    document.hidden ? invalidateSnapshot() : resume(),
  );
  window.addEventListener("pagehide", invalidateSnapshot);
  document.addEventListener("freeze", invalidateSnapshot);
  document.addEventListener("resume", resume);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) resume();
  });
  window.addEventListener("focus", resume);
  window.addEventListener("online", resume);
  window.addEventListener("storage", (event) => {
    if (event.storageArea !== localStorage) return;
    if (event.key === deadlineKey && active && !leaving && event.newValue) {
      const next = Number(event.newValue);
      if (Number.isFinite(next) && Date.now() < deadline) {
        deadline = next;
        schedule();
      }
      return;
    }
    if (
      !active ||
      leaving ||
      (event.key !== "access_token" && event.key !== null)
    )
      return;
    // A login in another tab must never inherit the old account's store.
    leaving = true;
    cover();
    if (event.newValue) window.location.reload();
    else window.location.replace(loginURL);
  });

  return {
    rejected(header) {
      if (active && auth.token && header === "Token " + auth.token) leave();
    },
  };
}
